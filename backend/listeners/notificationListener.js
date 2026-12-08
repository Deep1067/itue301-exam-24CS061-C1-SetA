const parcelEvents = require('../events/parcelEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Simulates an asynchronous SMS notification whenever a parcel is booked.
 * Errors are caught and logged so background work never crashes the server.
 */
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(
      `[NOTIFY] start | ${new Date().toISOString()} | Sending SMS for ${trackingId} -> ${destinationCity} (${email})`
    );
    await delay(2000);
    console.log(
      `[NOTIFY] done  | ${new Date().toISOString()} | SMS sent for ${trackingId} (${email})`
    );
  } catch (err) {
    console.error(`[NOTIFY] error | ${new Date().toISOString()} | ${err.message}`);
  }
});
