// booking.js
//
// Handles the "Book a Room" form on booking.html.

async function populateRoomSelect() {
  const select = document.getElementById("room-select");

  try {
    const rooms = await getRooms();
    rooms.forEach((room) => {
      const option = document.createElement("option");
      option.value = room.id;
      option.textContent = `${room.name} (seats ${room.capacity})`;
      select.appendChild(option);
    });
  } catch (err) {
    const statusEl = document.getElementById("form-status");
    statusEl.textContent = "Could not load rooms: " + err.message;
    statusEl.className = "status-message error";
  }
}

async function handleBookingSubmit(event) {
  event.preventDefault();

  const statusEl = document.getElementById("form-status");
  statusEl.className = "status-message";
  statusEl.textContent = "";

  const bookingData = {
    roomId: document.getElementById("room-select").value,
    clubName: document.getElementById("club-name").value,
    date: document.getElementById("date").value,
    startTime: document.getElementById("start-time").value,
    endTime: document.getElementById("end-time").value,
    purpose: document.getElementById("purpose").value,
  };

  // Client-side check so the user gets feedback before a round trip
  if (bookingData.endTime <= bookingData.startTime) {
    statusEl.textContent = "End time must be after start time.";
    statusEl.classList.add("error");
    return;
  }

  try {
    const booking = await createBooking(bookingData);
    console.log("Booking created:", booking);
    statusEl.textContent = "Booking saved. You can see it under My Bookings.";
    statusEl.classList.add("success");
    event.target.reset();
  } catch (err) {
    statusEl.textContent = "Could not save booking: " + err.message;
    statusEl.classList.add("error");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  populateRoomSelect();
  document
    .getElementById("booking-form")
    .addEventListener("submit", handleBookingSubmit);
});
