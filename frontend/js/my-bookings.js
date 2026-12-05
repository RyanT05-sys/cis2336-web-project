// my-bookings.js
//
// Renders the list of bookings on my-bookings.html and lets the
// user cancel a booking.

// Club names and purposes are typed by users, so escape them before
// putting them into innerHTML.
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function bookingToHtml(booking, roomName) {
  const purpose = booking.purpose
    ? `<div>${escapeHtml(booking.purpose)}</div>`
    : "";

  return `
    <div class="booking-item">
      <div>
        <strong>${escapeHtml(roomName)}</strong> &middot; ${escapeHtml(booking.clubName)}
        <div>${escapeHtml(booking.date)}, ${escapeHtml(booking.startTime)} to ${escapeHtml(booking.endTime)}</div>
        ${purpose}
      </div>
      <button type="button" data-id="${escapeHtml(booking.id)}">Cancel</button>
    </div>
  `;
}

async function renderBookings() {
  const container = document.getElementById("bookings-list");

  try {
    const [bookings, rooms] = await Promise.all([getBookings(), getRooms()]);

    if (!bookings || bookings.length === 0) {
      container.innerHTML = "<p>No bookings yet. Head to Book a Room to make one.</p>";
      return;
    }

    const roomNames = {};
    rooms.forEach((room) => {
      roomNames[room.id] = room.name;
    });

    container.innerHTML = bookings
      .map((b) => bookingToHtml(b, roomNames[b.roomId] || b.roomId))
      .join("");

    container.querySelectorAll("button[data-id]").forEach((button) => {
      button.addEventListener("click", () =>
        handleCancelClick(button.dataset.id)
      );
    });
  } catch (err) {
    container.innerHTML = `<p class="status-message error">Could not load bookings: ${escapeHtml(err.message)}</p>`;
  }
}

async function handleCancelClick(bookingId) {
  try {
    await deleteBooking(bookingId);
  } catch (err) {
    alert("Could not cancel booking: " + err.message);
  }
  await renderBookings();
}

document.addEventListener("DOMContentLoaded", renderBookings);
