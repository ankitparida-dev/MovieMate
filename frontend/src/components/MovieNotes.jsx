import React, { useState } from 'react';
import RatingStars from './RatingStars';
import styles from './MovieNotes.module.css';
import { useNotifications } from '../hooks/useNotifications';  // ✅ ADD THIS

const MovieNotes = ({ movie }) => {
  const [rating, setRating] = useState(movie?.existingNote?.rating ?? null);
  const [noteText, setNoteText] = useState(movie?.existingNote?.note || '');
  const [showEditor, setShowEditor] = useState(
    Boolean(movie?.existingNote?.note || movie?.existingNote?.rating)
  );
  const [saveStatus, setSaveStatus] = useState('');
  const [previousMovieId, setPreviousMovieId] = useState(movie?.id);
  const [previousNote, setPreviousNote] = useState(movie?.existingNote);

  if (previousMovieId !== movie?.id || previousNote !== movie?.existingNote) {
    setPreviousMovieId(movie?.id);
    setPreviousNote(movie?.existingNote);
    setRating(movie?.existingNote?.rating ?? null);
    setNoteText(movie?.existingNote?.note || '');
    setShowEditor(Boolean(movie?.existingNote?.note || movie?.existingNote?.rating));
  }

  const { addNotification } = useNotifications();  // ✅ ADD THIS

  // Save to localStorage
  
  const handleRatingChange = async (newRating) => {
    setRating(newRating);
    try {
      await movie.onSave(
        movie.id,
        movie.mediaType,
        {
          rating: newRating,
          note: noteText,
          isFavorite: movie.existingNote?.isFavorite || false
        }
      );
      addNotification(
        'Movie Rated',
        `You rated "${movie.title}" ${newRating}/10`,
        'success'
      );
    } catch {
      setSaveStatus('✕ Could not save rating. Please try again.');
    }
  };

  const handleNoteChange = (e) => {
    setNoteText(e.target.value);
  };

  const handleSaveNote = async () => {
    if (!noteText.trim() && !rating) {
      addNotification('Cannot Save', 'Please add a rating or write a note', 'warning');
      return;
    }
    try {
      await movie.onSave(
        movie.id,
        movie.mediaType,
        {
          rating,
          note: noteText,
          isFavorite: movie.existingNote?.isFavorite || false
        }
      );
      setSaveStatus('✓ Saved!');
      setTimeout(() => setSaveStatus(''), 2000);
    } catch {
      setSaveStatus('✕ Could not save note. Please try again.');
      return;
    }
   
    // ✅ ADD NOTIFICATION FOR SAVING NOTE
    addNotification(
      'Note Saved', 
      `Your note for "${movie.title}" has been saved!`, 
      'success'
    );
  };

  const handleDeleteNote = async () => {
    if (window.confirm('Delete this note?')) {
      try {
        await movie.onDelete(movie.id, movie.mediaType);
        setRating(null);
        setNoteText('');
        setShowEditor(false);
        addNotification(
          'Note Deleted',
          `Your note for "${movie.title}" has been deleted`,
          'info'
        );
      } catch {
        setSaveStatus('✕ Could not delete note. Please try again.');
      }
    }
  };


  return (
    <div className={styles.notesContainer}>
      <div className={styles.header}>
        <h3>
          <i className="fas fa-pen"></i>
          My Notes & Rating
        </h3>
        {!showEditor && !noteText && !rating && (
          <button className={styles.editBtn} onClick={() => setShowEditor(true)}>
            <i className="fas fa-plus"></i> Add Note
          </button>
        )}
        {(showEditor || noteText || rating) && !showEditor && (
          <button className={styles.editBtn} onClick={() => setShowEditor(true)}>
            <i className="fas fa-edit"></i> Edit Note
          </button>
        )}
      </div>

      {/* Rating Section */}
      <div className={styles.ratingSection}>
        <div className={styles.ratingLabel}>
          <i className="fas fa-star"></i>
          <span>Your Rating (Click on stars)</span>
        </div>
        <RatingStars 
          rating={rating} 
          onRatingChange={handleRatingChange}
          size="medium"
        />
        {rating && <span className={styles.ratingValue}>{rating}/10</span>}
      </div>      

      {/* Textarea Section */}
      {showEditor && (
        <div className={styles.noteSection}>
          <label>
            <i className="fas fa-sticky-note"></i>
            Personal Notes
          </label>
          <textarea
            value={noteText}
            onChange={handleNoteChange}
            placeholder="Write your thoughts about this movie..."
            className={styles.noteTextarea}
            rows={4}
            autoFocus
          />
          <div className={styles.noteActions}>
            <button className={styles.saveBtn} onClick={handleSaveNote}>
              <i className="fas fa-save"></i> Save Note
            </button>
            {(noteText || rating) && (
              <button className={styles.deleteBtn} onClick={handleDeleteNote}>
                <i className="fas fa-trash"></i> Delete
              </button>
            )}
          </div>
        </div>
      )}

      {/* Preview existing note */}
      {!showEditor && noteText && (
        <div className={styles.notePreview}>
          <label>
            <i className="fas fa-sticky-note"></i>
            Your Note:
          </label>
          <p>{noteText}</p>
        </div>
      )}

      {saveStatus && (
        <div className={saveStatus.includes('✓') ? styles.successMessage : styles.errorMessage}>
          {saveStatus}
        </div>
      )}
    </div>
  );
};

export default MovieNotes;