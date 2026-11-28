package com.relife.note.service;

import com.relife.common.ResourceNotFoundException;
import com.relife.note.dto.NoteDto;
import com.relife.note.dto.NoteRequest;
import com.relife.note.entity.Note;
import com.relife.note.repository.NoteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class NoteService {

    private final NoteRepository noteRepository;

    public NoteService(NoteRepository noteRepository) {
        this.noteRepository = noteRepository;
    }

    @Transactional
    public NoteDto createNote(Long userId, NoteRequest request) {
        Note note = new Note(
                userId,
                request.getTitle().trim(),
                request.getBody(),
                request.getTags(),
                request.isPinned()
        );
        Note saved = noteRepository.save(note);
        return NoteDto.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<NoteDto> getNotes(Long userId, String query, String tag) {
        List<Note> notes;
        if (query != null && !query.isBlank()) {
            notes = noteRepository.searchNotes(userId, query.trim());
        } else if (tag != null && !tag.isBlank()) {
            notes = noteRepository.findByTag(userId, tag.trim());
        } else {
            notes = noteRepository.findByUserIdOrderByPinnedDescUpdatedAtDesc(userId);
        }
        return notes.stream().map(NoteDto::fromEntity).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public NoteDto getNoteById(Long userId, Long noteId) {
        Note note = getNoteEntity(userId, noteId);
        return NoteDto.fromEntity(note);
    }

    @Transactional
    public NoteDto updateNote(Long userId, Long noteId, NoteRequest request) {
        Note note = getNoteEntity(userId, noteId);
        note.setTitle(request.getTitle().trim());
        note.setBody(request.getBody());
        note.setTags(request.getTags());
        note.setPinned(request.isPinned());

        Note updated = noteRepository.save(note);
        return NoteDto.fromEntity(updated);
    }

    @Transactional
    public NoteDto togglePin(Long userId, Long noteId) {
        Note note = getNoteEntity(userId, noteId);
        note.setPinned(!note.isPinned());
        Note updated = noteRepository.save(note);
        return NoteDto.fromEntity(updated);
    }

    @Transactional
    public void deleteNote(Long userId, Long noteId) {
        Note note = getNoteEntity(userId, noteId);
        noteRepository.delete(note);
    }

    public Note getNoteEntity(Long userId, Long noteId) {
        return noteRepository.findByIdAndUserId(noteId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Note not found with id: " + noteId));
    }
}

