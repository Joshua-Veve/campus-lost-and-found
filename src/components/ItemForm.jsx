import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { LOCATIONS, OTHER_LOCATION_VALUE, sanitizeLocationDetail } from '../constants/locations';
import { uploadImage, validateImageFile } from '../services/storageService';
import { CategoryGrid } from './CategoryGrid';
import { Icon } from './Icons';

function getTodayIso() {
  return new Date().toISOString().split('T')[0];
}

export function ItemForm({
  type = 'lost',
  initialValues = null,
  submitLabel,
  submitting = false,
  onSubmit,
  onCancel,
}) {
  const isFound = type === 'found';

  const [category, setCategory] = useState(initialValues?.category || '');
  const [title, setTitle] = useState(initialValues?.title || '');
  const [description, setDescription] = useState(initialValues?.description || '');
  const [location, setLocation] = useState(initialValues?.location || '');
  const [locationDetail, setLocationDetail] = useState(initialValues?.locationDetail || '');
  const [heldAtSecurity, setHeldAtSecurity] = useState(initialValues?.heldBy === 'security');
  const [date, setDate] = useState(initialValues?.date || getTodayIso());

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(initialValues?.imageUrl || '');
  const [imageError, setImageError] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});

  const titleRef = useRef(null);
  const descRef = useRef(null);
  const locationRef = useRef(null);
  const locationDetailRef = useRef(null);
  const dateRef = useRef(null);
  const fileInputRef = useRef(null);

  const isOtherLocation = location === OTHER_LOCATION_VALUE;

  const hasLegacyLocation = Boolean(
    initialValues?.location && !LOCATIONS.includes(initialValues.location)
  );

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const validate = () => {
    const next = {};
    const verb = isFound ? 'found' : 'lost';

    if (!category) {
      next.category = 'Please pick a category from the 8 options above.';
    }
    if (!title.trim()) {
      next.title = 'Please enter a short title (for example, "Silver HP Laptop" or "Student ID").';
    } else if (title.trim().length < 3) {
      next.title = 'Title is too short. Use at least 3 characters.';
    }
    if (!description.trim()) {
      next.description = 'Please describe colour, brand, or unique details to help identify it.';
    }
    if (!location) {
      next.location = `Please choose where you ${verb} it`;
    }
    if (location === OTHER_LOCATION_VALUE && !locationDetail.trim()) {
      next.locationDetail = `Please tell us where exactly you ${verb} it.`;
    }
    if (!date) {
      next.date = `Please choose the date you ${verb} it.`;
    } else if (date > getTodayIso()) {
      next.date = 'Date cannot be in the future.';
    }
    return next;
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationMsg = validateImageFile(file);
    if (validationMsg) {
      setImageError(validationMsg);
      e.target.value = '';
      return;
    }

    setImageError('');
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemovePhoto = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl('');
    setImageError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    setTouched({
      category: true,
      title: true,
      description: true,
      location: true,
      locationDetail: true,
      date: true,
    });

    if (Object.keys(nextErrors).length > 0 || imageError) {
      if (nextErrors.title) titleRef.current?.focus();
      else if (nextErrors.description) descRef.current?.focus();
      else if (nextErrors.location) locationRef.current?.focus();
      else if (nextErrors.locationDetail) locationDetailRef.current?.focus();
      else if (nextErrors.date) dateRef.current?.focus();
      return;
    }

    let finalImageUrl = previewUrl;
    if (selectedFile) {
      setUploadingImage(true);
      try {
        finalImageUrl = await uploadImage(selectedFile);
      } catch (err) {
        setImageError(err?.message || 'Could not process this photo. Try another image.');
        setUploadingImage(false);
        return;
      }
      setUploadingImage(false);
    }

    await onSubmit({
      type,
      category,
      title: title.trim(),
      description: description.trim(),
      location: location.trim(),
      locationDetail: sanitizeLocationDetail(locationDetail),
      heldBy: isFound && heldAtSecurity ? 'security' : '',
      date,
      imageUrl: finalImageUrl,
    });
  };

  const isBusy = submitting || uploadingImage;

  return (
    <form className="card item-form-card" onSubmit={handleSubmit} noValidate>
      {isFound && (
        <div className="alert-banner alert-banner--info" role="note">
          <Icon name="camera" size={20} />
          <span>
            <strong>Photo strongly encouraged:</strong> Adding a clear photo helps the owner
            recognise their item faster and verify ownership.
          </span>
        </div>
      )}

      <CategoryGrid
        value={category}
        onChange={(val) => {
          setCategory(val);
          setTouched((prev) => ({ ...prev, category: true }));
          setErrors((prev) => ({ ...prev, category: '' }));
        }}
        error={touched.category ? errors.category : ''}
      />

      <div className="field">
        <label htmlFor="item-title">
          Item title <span aria-hidden="true">*</span>
        </label>
        <p id="title-hint" className="field-hint">
          Keep it clear and searchable (e.g. &ldquo;Blue Casio Calculator&rdquo;).
        </p>
        <input
          ref={titleRef}
          id="item-title"
          name="title"
          type="text"
          className="input"
          required
          maxLength={80}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
          }}
          onBlur={() => {
            setTouched((prev) => ({ ...prev, title: true }));
            setErrors(validate());
          }}
          aria-invalid={touched.title && Boolean(errors.title)}
          aria-describedby={
            touched.title && errors.title ? 'title-hint title-error' : 'title-hint'
          }
          placeholder={isFound ? 'What did you find?' : 'What did you lose?'}
        />
        {touched.title && errors.title && (
          <p id="title-error" className="field-error">
            <Icon name="alert-circle" size={15} />
            <span>{errors.title}</span>
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="item-description">
          Description <span aria-hidden="true">*</span>
        </label>
        <p id="desc-hint" className="field-hint">
          Include colour, brand, stickers, or identifying marks. Avoid sharing private numbers.
        </p>
        <textarea
          ref={descRef}
          id="item-description"
          name="description"
          className="textarea"
          required
          maxLength={600}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (errors.description) setErrors((prev) => ({ ...prev, description: '' }));
          }}
          onBlur={() => {
            setTouched((prev) => ({ ...prev, description: true }));
            setErrors(validate());
          }}
          aria-invalid={touched.description && Boolean(errors.description)}
          aria-describedby={
            touched.description && errors.description ? 'desc-hint desc-error' : 'desc-hint'
          }
          placeholder="Describe distinguishing features..."
        />
        {touched.description && errors.description && (
          <p id="desc-error" className="field-error">
            <Icon name="alert-circle" size={15} />
            <span>{errors.description}</span>
          </p>
        )}
      </div>

      <div className="form-two-col">
        <div className="field">
          <label htmlFor="item-location">
            Location <span aria-hidden="true">*</span>
          </label>
          <select
            ref={locationRef}
            id="item-location"
            name="location"
            className="select"
            required
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setTouched((prev) => ({ ...prev, location: true }));
              setErrors((prev) => ({ ...prev, location: '' }));
            }}
            onBlur={() => {
              setTouched((prev) => ({ ...prev, location: true }));
              setErrors(validate());
            }}
            aria-invalid={touched.location && Boolean(errors.location)}
            aria-describedby={touched.location && errors.location ? 'location-error' : undefined}
          >
            <option value="">Choose a location</option>
            {hasLegacyLocation && (
              <option value={initialValues.location}>{initialValues.location}</option>
            )}
            {LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
          {touched.location && errors.location && (
            <p id="location-error" className="field-error">
              <Icon name="alert-circle" size={15} />
              <span>{errors.location}</span>
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="item-date">
            Date {isFound ? 'found' : 'lost'} <span aria-hidden="true">*</span>
          </label>
          <input
            ref={dateRef}
            id="item-date"
            name="date"
            type="date"
            className="input"
            required
            max={getTodayIso()}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              if (errors.date) setErrors((prev) => ({ ...prev, date: '' }));
            }}
            onBlur={() => {
              setTouched((prev) => ({ ...prev, date: true }));
              setErrors(validate());
            }}
            aria-invalid={touched.date && Boolean(errors.date)}
            aria-describedby={touched.date && errors.date ? 'date-error' : undefined}
          />
          {touched.date && errors.date && (
            <p id="date-error" className="field-error">
              <Icon name="alert-circle" size={15} />
              <span>{errors.date}</span>
            </p>
          )}
        </div>
      </div>

      <div className="field">
        <div className="field-label-row">
          <label htmlFor="item-location-detail">
            {isOtherLocation ? (
              <>
                Where exactly? <span aria-hidden="true">*</span>
              </>
            ) : (
              'Specific place (optional)'
            )}
          </label>
          <span className="field-counter" aria-live="off">
            {locationDetail.length}/60
          </span>
        </div>
        <p id="location-detail-hint" className="field-hint">
          {isOtherLocation
            ? 'Describe the off-campus or other spot clearly (max 60 characters).'
            : 'e.g. A2 in the Academic block, 2nd floor, near the stairs'}
        </p>
        <input
          ref={locationDetailRef}
          id="item-location-detail"
          name="locationDetail"
          type="text"
          className="input"
          required={isOtherLocation}
          maxLength={60}
          value={locationDetail}
          onChange={(e) => {
            setLocationDetail(e.target.value);
            if (errors.locationDetail) {
              setErrors((prev) => ({ ...prev, locationDetail: '' }));
            }
          }}
          onBlur={() => {
            setTouched((prev) => ({ ...prev, locationDetail: true }));
            setErrors(validate());
          }}
          aria-invalid={touched.locationDetail && Boolean(errors.locationDetail)}
          aria-describedby={
            touched.locationDetail && errors.locationDetail
              ? 'location-detail-hint location-detail-error'
              : 'location-detail-hint'
          }
          placeholder={isOtherLocation ? 'e.g. Gate 2 shuttle stop' : 'Room, floor, or landmark (optional)'}
        />
        {touched.locationDetail && errors.locationDetail && (
          <p id="location-detail-error" className="field-error">
            <Icon name="alert-circle" size={15} />
            <span>{errors.locationDetail}</span>
          </p>
        )}
      </div>

      {isFound && (
        <div className="field">
          <label className="checkbox-row" htmlFor="item-held-security">
            <input
              id="item-held-security"
              type="checkbox"
              checked={heldAtSecurity}
              onChange={(e) => setHeldAtSecurity(e.target.checked)}
            />
            <span>I handed this item to the security office</span>
          </label>
        </div>
      )}

      <div className="field">
        <label htmlFor="item-photo">
          Photo {isFound ? '(strongly encouraged)' : '(optional)'}
        </label>
        <p id="photo-hint" className="field-hint">
          JPG, PNG, or WebP up to 5MB. Avoid showing ID numbers or faces in photos.
        </p>

        <div className="photo-upload-box">
          {previewUrl ? (
            <div className="photo-preview">
              <img
                src={previewUrl}
                alt={`Preview of ${title || 'item'}`}
                className="photo-preview__img"
              />
              <div className="photo-preview__actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Replace photo
                </button>
                <button type="button" className="btn btn-ghost" onClick={handleRemovePhoto}>
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <label htmlFor="item-photo" className="photo-dropzone">
              <Icon name="camera" size={24} />
              <span>Tap to choose a photo</span>
            </label>
          )}

          <input
            ref={fileInputRef}
            id="item-photo"
            name="photo"
            type="file"
            accept="image/*"
            className="visually-hidden"
            aria-describedby={imageError ? 'photo-hint photo-error' : 'photo-hint'}
            onChange={handleFileChange}
          />
        </div>

        {imageError && (
          <p id="photo-error" className="field-error">
            <Icon name="alert-circle" size={15} />
            <span>{imageError}</span>
          </p>
        )}
      </div>

      {/* Fitts's Law: full-width primary CTA reachable at the bottom on mobile */}
      <div className="form-actions-bar">
        {onCancel && (
          <button
            type="button"
            className="btn btn-outline btn-cta-mobile"
            disabled={isBusy}
            onClick={onCancel}
          >
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary btn-cta-mobile" disabled={isBusy}>
          {isBusy ? (
            <>
              <span className="spinner" aria-hidden="true" />
              <span>{uploadingImage ? 'Uploading photo…' : 'Saving post…'}</span>
            </>
          ) : (
            <>
              <span>{submitLabel || (isFound ? 'Post Found Item' : 'Post Lost Item')}</span>
              <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
