# Task Manager

A full-stack Task Manager application built using React, Vite, Node.js, and Express. The application allows users to create, view, update, and delete tasks through a simple and responsive user interface.

## Features

* Add new tasks
* View all tasks
* Mark tasks as completed
* Delete tasks
* REST API integration
* Responsive user interface
* Data persistence using JSON storage

## Tech Stack

### Frontend

* React
* Vite
* CSS

### Backend

* Node.js
* Express.js

### Data Storage

* JSON File (`tasks.json`)

## Project Structure

task-manager/
├── frontend/
│ ├── src/
│ ├── public/
│ └── package.json
│
├── backend/
│ ├── server.js
│ ├── tasks.json
│ └── package.json
│
└── README.md

## Installation and Setup

### Clone the Repository

git clone https://github.com/Khushi-Dubey649/task-manager.git

### Backend Setup

cd backend

npm install

npm start

Backend runs on:

http://localhost:5000

### Frontend Setup

cd frontend

npm install

npm run dev

Frontend runs on:

http://localhost:5173

## API Endpoints

### Get All Tasks

GET /tasks

### Create Task

POST /tasks

### Update Task

PUT /tasks/:id

### Delete Task

DELETE /tasks/:id

## Future Enhancements

* User Authentication
* MongoDB Integration
* Task Categories
* Due Dates and Reminders
* Search and Filter Tasks

## Author

Khushi Dubey

GitHub: https://github.com/Khushi-Dubey649
