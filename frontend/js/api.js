// api.js
//
// The ONLY file that talks to the backend. rooms.js, booking.js and
// my-bookings.js call these functions and never use fetch() directly.
//
// The Express server serves this frontend and the API from the same
// origin, so relative URLs like "/api/rooms" work without CORS setup.

// Turn a failed response into an Error carrying the server's message.
async function parseResponse(response) {
  let data = null;
  try {
    data = await response.json();
  } catch (err) {
    // Response had no JSON body; fall through to the generic error below.
  }
  if (!response.ok) {
    const message = (data && data.error) || `Request failed (${response.status})`;
    throw new Error(message);
  }
  return data;
}

// ---------- Rooms ----------

async function getRooms() {
  const response = await fetch("/api/rooms");
  return await parseResponse(response);
}

async function getRoomById(id) {
  const response = await fetch(`/api/rooms/${encodeURIComponent(id)}`);
  return await parseResponse(response);
}

// ---------- Bookings ----------

async function getBookings() {
  const response = await fetch("/api/bookings");
  return await parseResponse(response);
}

async function createBooking(bookingData) {
  // bookingData: { roomId, clubName, date, startTime, endTime, purpose }
  const response = await fetch("/api/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bookingData),
  });
  return await parseResponse(response);
}

async function deleteBooking(id) {
  const response = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  return await parseResponse(response);
}
