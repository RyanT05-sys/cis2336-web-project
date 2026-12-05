// Bookings API
//   GET    /api/bookings       -> return the full list of bookings
//   POST   /api/bookings       -> create a new booking, save it to bookings.json
//   DELETE /api/bookings/:id   -> remove a booking by id

const express = require("express");
const router = express.Router();
const { readData, writeData } = require("../utils/jsonStore");

const REQUIRED_FIELDS = ["roomId", "clubName", "date", "startTime", "endTime"];

// GET /api/bookings
router.get("/", (req, res) => {
  const bookings = readData("bookings.json");
  res.json(bookings);
});

// POST /api/bookings
router.post("/", (req, res) => {
  const body = req.body || {};

  // Required fields must be present and non-empty
  const missing = REQUIRED_FIELDS.filter(
    (field) => typeof body[field] !== "string" || body[field].trim() === ""
  );
  if (missing.length > 0) {
    return res
      .status(400)
      .json({ error: `Missing required field(s): ${missing.join(", ")}` });
  }

  // The room must exist
  const rooms = readData("rooms.json");
  if (!rooms.some((r) => r.id === body.roomId)) {
    return res.status(400).json({ error: "Unknown roomId" });
  }

  // End time must come after start time ("HH:MM" strings compare correctly)
  if (body.endTime <= body.startTime) {
    return res.status(400).json({ error: "End time must be after start time" });
  }

  const bookings = readData("bookings.json");

  // Stretch goal: block overlapping bookings for the same room and date
  const conflict = bookings.some(
    (b) =>
      b.roomId === body.roomId &&
      b.date === body.date &&
      body.startTime < b.endTime &&
      body.endTime > b.startTime
  );
  if (conflict) {
    return res
      .status(409)
      .json({ error: "That room is already booked during this time" });
  }

  const newBooking = {
    id: Date.now().toString(),
    roomId: body.roomId,
    clubName: body.clubName.trim(),
    date: body.date,
    startTime: body.startTime,
    endTime: body.endTime,
    purpose: (body.purpose || "").trim(),
  };

  bookings.push(newBooking);
  writeData("bookings.json", bookings);
  res.status(201).json(newBooking);
});

// DELETE /api/bookings/:id
router.delete("/:id", (req, res) => {
  const bookings = readData("bookings.json");
  const remaining = bookings.filter((b) => b.id !== req.params.id);

  if (remaining.length === bookings.length) {
    return res.status(404).json({ error: "Booking not found" });
  }

  writeData("bookings.json", remaining);
  res.status(200).json({ message: "Booking canceled" });
});

module.exports = router;
