import { useEffect, useState } from 'react';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_BYTES = 5 * 1024 * 1024;

export default function TaskForm({
  initialValues,
  onSubmit,
  submitLabel = 'Save Task',
  busy = false,
}) {
  const [title, setTitle] = useState(initialValues?.title || '');
  const [description, setDescription] = useState(initialValues?.description || '');
  const [status, setStatus] = useState(initialValues?.status || 'todo');
  const [priority, setPriority] = useState(initialValues?.priority || 'medium');
  const [category, setCategory] = useState(initialValues?.category || 'General');
  const [dueDate, setDueDate] = useState(
    initialValues?.dueDate ? String(initialValues.dueDate).slice(0, 10) : ''
  );
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [removeAttachment, setRemoveAttachment] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        attachment: 'Attachment must be a JPEG, PNG, WebP, or GIF image.',
      }));
      return;
    }

    if (file.size > MAX_BYTES) {
      setErrors((prev) => ({
        ...prev,
        attachment: 'Attachment must be 5 MB or smaller.',
      }));
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setAttachmentFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setRemoveAttachment(false);
    setErrors((prev) => ({ ...prev, attachment: undefined }));
  }

  function validate() {
    const nextErrors = {};
    const trimmed = title.trim();
    if (!trimmed) {
      nextErrors.title = 'Task title is required.';
    } else if (trimmed.length < 2) {
      nextErrors.title = 'Title must be at least 2 characters.';
    } else if (trimmed.length > 160) {
      nextErrors.title = 'Title cannot exceed 160 characters.';
    }

    if (description.trim().length > 2000) {
      nextErrors.description = 'Description cannot exceed 2000 characters.';
    }

    if (category.trim().length > 40) {
      nextErrors.category = 'Category cannot exceed 40 characters.';
    }

    setErrors((prev) => ({ ...prev, ...nextErrors }));
    return Object.keys(nextErrors).length === 0 && !errors.attachment;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('description', description.trim());
    formData.append('status', status);
    formData.append('priority', priority);
    formData.append('category', category.trim() || 'General');
    formData.append('dueDate', dueDate || '');

    if (attachmentFile) {
      formData.append('attachment', attachmentFile);
    } else if (removeAttachment) {
      formData.append('removeAttachment', 'true');
    }

    await onSubmit(formData);
  }

  const displayedPreview =
    previewUrl || (!removeAttachment ? initialValues?.attachmentUrl : '');

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="tm-title">Title *</label>
        <input
          id="tm-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Build task filtering endpoint"
        />
        {errors.title && <div className="field-error">{errors.title}</div>}
      </div>

      <div className="field">
        <label htmlFor="tm-desc">Description</label>
        <textarea
          id="tm-desc"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add acceptance criteria or notes..."
        />
        {errors.description && <div className="field-error">{errors.description}</div>}
      </div>

      <div className="grid-two">
        <div className="field">
          <label htmlFor="tm-status">Status</label>
          <select id="tm-status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="tm-priority">Priority</label>
          <select id="tm-priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      <div className="grid-two">
        <div className="field">
          <label htmlFor="tm-category">Category</label>
          <input
            id="tm-category"
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="General, Engineering, Design..."
          />
          {errors.category && <div className="field-error">{errors.category}</div>}
        </div>

        <div className="field">
          <label htmlFor="tm-due">Due Date</label>
          <input
            id="tm-due"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="tm-attachment">Optional Image Attachment (Multer)</label>
        <input
          id="tm-attachment"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileChange}
        />
        {errors.attachment && <div className="field-error">{errors.attachment}</div>}
        {displayedPreview && (
          <div style={{ marginTop: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <img
              src={displayedPreview}
              alt="Task attachment preview"
              style={{ width: '110px', height: '80px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border)' }}
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                if (previewUrl) URL.revokeObjectURL(previewUrl);
                setPreviewUrl('');
                setAttachmentFile(null);
                setRemoveAttachment(true);
              }}
            >
              Remove Image
            </button>
          </div>
        )}
      </div>

      <button type="submit" className="btn btn-primary" disabled={busy}>
        {busy ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}
