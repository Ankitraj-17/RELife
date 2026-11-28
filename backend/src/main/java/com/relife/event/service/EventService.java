package com.relife.event.service;

import com.relife.common.ResourceNotFoundException;
import com.relife.event.dto.EventDto;
import com.relife.event.dto.EventRequest;
import com.relife.event.entity.Event;
import com.relife.event.repository.EventRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class EventService {

    private final EventRepository eventRepository;

    public EventService(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    @Transactional
    public EventDto createEvent(Long userId, EventRequest request) {
        Event event = new Event(
                userId,
                request.getTitle().trim(),
                request.getEventDate(),
                request.getStartTime(),
                request.getEndTime(),
                request.getLocation(),
                request.getDescription(),
                request.getReminderAt()
        );
        Event saved = eventRepository.save(event);
        return EventDto.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<EventDto> getEvents(Long userId, LocalDate startDate, LocalDate endDate) {
        List<Event> events;
        if (startDate != null && endDate != null) {
            events = eventRepository.findEventsInRange(userId, startDate, endDate);
        } else {
            events = eventRepository.findByUserIdOrderByEventDateAscStartTimeAsc(userId);
        }
        return events.stream().map(EventDto::fromEntity).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public EventDto getEventById(Long userId, Long eventId) {
        Event event = getEventEntity(userId, eventId);
        return EventDto.fromEntity(event);
    }

    @Transactional
    public EventDto updateEvent(Long userId, Long eventId, EventRequest request) {
        Event event = getEventEntity(userId, eventId);
        event.setTitle(request.getTitle().trim());
        event.setEventDate(request.getEventDate());
        event.setStartTime(request.getStartTime());
        event.setEndTime(request.getEndTime());
        event.setLocation(request.getLocation());
        event.setDescription(request.getDescription());
        event.setReminderAt(request.getReminderAt());

        Event updated = eventRepository.save(event);
        return EventDto.fromEntity(updated);
    }

    @Transactional
    public void deleteEvent(Long userId, Long eventId) {
        Event event = getEventEntity(userId, eventId);
        eventRepository.delete(event);
    }

    public Event getEventEntity(Long userId, Long eventId) {
        return eventRepository.findByIdAndUserId(eventId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + eventId));
    }
}

