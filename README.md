# Slitherlink

A full-stack browser puzzle game built with Java, React, and PostgreSQL.

Connect the dots to form a single closed loop. Each numbered cell indicates how many of its surrounding edges must belong to the loop.

## Features

- Three difficulty levels: 5×5, 7×7, and 10×10 boards.
- Server-side validation of puzzle solutions.
- Custom board editor with private, friends-only, and public sharing.
- Board submission and moderation workflow.
- User accounts, profiles, friends, and achievements.
- Leaderboards, game history, comments, and board ratings.
- Customizable board themes.
- AI chat assistant for questions about Slitherlink.
- Docker configuration for the frontend, backend, and AI service.

## Gameplay video

[![Watch the gameplay demo](https://img.youtube.com/vi/K78A5b9qBDQ/hqdefault.jpg)](https://www.youtube.com/watch?v=K78A5b9qBDQ)

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS |
| Backend | Java, Spring Boot, Hibernate / JPA |
| Database | PostgreSQL |
| AI assistant | Python, FastAPI, OpenAI API |
| Testing | JUnit 5, Spring Boot Test, H2 |
| Deployment | Docker Compose, Nginx |

## Project structure

- `frontend/` — React application.
- `src/main/java/` — game logic, REST endpoints, and persistence services.
- `src/test/` — game logic and service integration tests.
- `ai-assistant/` — Python AI chat service.
- `design/` — game design diagrams and notes.

## Configuration

Copy `ai-assistant/.env.example` to `ai-assistant/.env`.
Set `OPENAI_API_KEY` to enable the AI assistant.

The Docker setup expects a PostgreSQL database named `gamestudio`
on the host machine, accessible from Docker through
`host.docker.internal:5432`.

Database credentials default to `postgres` / `postgres` and can be
overridden using `SPRING_DATASOURCE_USERNAME` and
`SPRING_DATASOURCE_PASSWORD` in the shell or a root `.env` file.

Start the services:

```bash
docker compose up --build
```

Open http://localhost:3000.

## About

Developed by Dmytro Sanzharivskyi as a project at TUKE.
This repository is a personal portfolio copy.