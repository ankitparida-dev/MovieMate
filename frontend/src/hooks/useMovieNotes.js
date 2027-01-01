import { useState, useEffect } from "react";
import {
  getUserNotes,
  saveNote as saveNoteRequest,
  deleteNote as deleteNoteRequest
} from "../api/api";

export const useMovieNotes = () => {
  const [notes, setNotes] = useState([]);

  const loadNotes = async () => {
    try {
      const userNotes = await getUserNotes();
      setNotes(Array.isArray(userNotes) ? userNotes : []);
    } catch (err) {
      console.error("Error loading notes:", err);
    }
  };

  useEffect(() => {
    let active = true;
    getUserNotes()
      .then((userNotes) => {
        if (active) setNotes(Array.isArray(userNotes) ? userNotes : []);
      })
      .catch((err) => console.error("Error loading notes:", err));

    return () => { active = false; };
  }, []);

  const getNote = (mediaId, mediaType = "movie") => {
    return notes.find(
      n => Number(n.mediaId) === Number(mediaId) && n.mediaType === mediaType
    );
  };

  const saveNote = async (
    mediaId,
    mediaType,
    title,
    poster_path,
    rating,
    noteText,
    isFavorite = false
  ) => {
    try {
      const response = await saveNoteRequest({
        mediaId,
        mediaType,
        title,
        poster_path,
        rating: rating || 0,
        note: noteText || "",
        isFavorite
      });
      await loadNotes();
      return response;

    } catch (err) {
      console.error("Save note error:", err);
      throw err;
    }
  };

  const deleteNote = async (mediaId, mediaType = "movie") => {
    try {
      await deleteNoteRequest(mediaId, mediaType);
      setNotes((previous) => previous.filter(
        (note) => !(Number(note.mediaId) === Number(mediaId) && note.mediaType === mediaType)
      ));
    } catch (err) {
      console.error("Delete note error:", err);
      throw err;
    }
  };
  const getFavorites = () => {
    return notes.filter(n => n.isFavorite);
  };

  const getRatedMovies = () => {
    return notes.filter(n => n.rating && n.rating > 0);
  };

  return {
    notes,
    getNote,
    saveNote,
    deleteNote,
    getFavorites,
    getRatedMovies
  };
};