import { useEffect, useRef, useState } from 'react';
import axios from 'axios';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function App() {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [title, setTitle] = useState('');
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [images, setImages] = useState([]);
  const [loadingGallery, setLoadingGallery] = useState(true);

  useEffect(() => {
    fetchImages();
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function fetchImages() {
    setLoadingGallery(true);
    try {
      const { data } = await api.get('/images');
      setImages(data.images || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load uploaded images.');
    } finally {
      setLoadingGallery(false);
    }
  }

  function handleFileSelection(file) {
    setError('');
    setStatusMessage('');
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Invalid file type. Please choose a JPEG, PNG, WebP, or GIF image.');
      return;
    }

    if (file.size > MAX_BYTES) {
      setError('File is too large. Maximum allowed size is 5 MB.');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    if (!title) {
      setTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
  }

  async function handleUpload(event) {
    event.preventDefault();
    if (!selectedFile) {
      setError('Please select an image to upload first.');
      return;
    }

    const formData = new FormData();
    formData.append('image', selectedFile);
    formData.append('title', title.trim() || selectedFile.name);

    setUploading(true);
    setProgress(0);
    setError('');
    setStatusMessage('');

    try {
      const { data } = await api.post('/images', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) {
            setProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      });

      setImages((prev) => [data.image, ...prev]);
      setStatusMessage(`Uploaded "${data.image.title}" successfully.`);
      setSelectedFile(null);
      setTitle('');
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl('');
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      setError(err.response?.data?.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id) {
    setError('');
    try {
      await api.delete(`/images/${id}`);
      setImages((prev) => prev.filter((img) => img.id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete image.');
    }
  }

  return (
    <div className="container">
      <header style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ margin: '0 0 0.3rem' }}>Image Upload & Preview Gallery</h1>
        <p style={{ margin: 0, color: 'var(--muted)' }}>
          Week 3 Assignment 2 — Express + Multer file upload connected to React
        </p>
      </header>

      <section className="card">
        <form onSubmit={handleUpload}>
          <div
            className={`dropzone ${dragging ? 'active' : ''}`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFileSelection(e.dataTransfer.files?.[0]);
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              style={{ display: 'none' }}
              onChange={(e) => handleFileSelection(e.target.files?.[0])}
            />
            <p style={{ margin: 0, fontWeight: 600 }}>
              Click to choose an image or drag and drop here
            </p>
            <p style={{ margin: '0.35rem 0 0', color: 'var(--muted)', fontSize: '0.85rem' }}>
              Supports JPEG, PNG, WebP, GIF up to 5 MB
            </p>
          </div>

          {previewUrl && selectedFile && (
            <div className="preview-box">
              <img src={previewUrl} alt="Selected upload preview" />
              <div>
                <h3 style={{ margin: '0 0 0.4rem' }}>Local Preview</h3>
                <p style={{ margin: '0 0 0.25rem', fontSize: '0.9rem', color: 'var(--muted)' }}>
                  File: {selectedFile.name}
                </p>
                <p style={{ margin: '0 0 0.75rem', fontSize: '0.9rem', color: 'var(--muted)' }}>
                  Size: {formatBytes(selectedFile.size)} ({selectedFile.type})
                </p>

                <div className="field" style={{ marginTop: 0 }}>
                  <label htmlFor="image-title">Image Title / Caption</label>
                  <input
                    id="image-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter a title for this image"
                  />
                </div>
              </div>
            </div>
          )}

          {uploading && (
            <div className="progress-track" aria-label="Upload progress">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          )}

          {error && <div className="alert-error">{error}</div>}
          {statusMessage && <div className="alert-success">{statusMessage}</div>}

          <div style={{ marginTop: '1.25rem' }}>
            <button type="submit" className="btn btn-primary" disabled={!selectedFile || uploading}>
              {uploading ? `Uploading (${progress}%)...` : 'Upload Image'}
            </button>
          </div>
        </form>
      </section>

      <section>
        <h2 style={{ marginBottom: '1rem' }}>Uploaded Images ({images.length})</h2>
        {loadingGallery ? (
          <p style={{ color: 'var(--muted)' }}>Loading gallery...</p>
        ) : images.length === 0 ? (
          <div className="card">
            <p style={{ margin: 0, color: 'var(--muted)' }}>
              No images uploaded yet. Select an image above to upload it to the Express server.
            </p>
          </div>
        ) : (
          <div className="gallery">
            {images.map((img) => (
              <article key={img.id} className="gallery-card">
                <img src={img.url} alt={img.title} />
                <div className="gallery-body">
                  <strong style={{ fontSize: '0.95rem' }}>{img.title}</strong>
                  <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>
                    {formatBytes(img.size)} &bull; {new Date(img.uploadedAt).toLocaleDateString()}
                  </span>
                  <button
                    type="button"
                    className="btn btn-danger"
                    style={{ marginTop: '0.4rem' }}
                    onClick={() => handleDelete(img.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
