import { Router } from "express";
import { requireAuth } from "../middlewares/requireAuth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { appointmentService } from "../services/appointment.service.js";
import { bookAppointmentSchema } from "../validators/appointment.validator.js";

export const appointmentRouter = Router();
appointmentRouter.use(requireAuth);

appointmentRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const input = bookAppointmentSchema.parse(req.body);
    const appointment = await appointmentService.book(input, req.user!.userId);
    sendSuccess(res, appointment, "Appointment booked successfully", 201);
  })
);

appointmentRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    sendSuccess(res, await appointmentService.myAppointments(req.user!.userId), "Appointments fetched");
  })
);

appointmentRouter.post(
  "/:id/cancel",
  asyncHandler(async (req, res) => {
    sendSuccess(res, await appointmentService.cancel(req.params.id, req.user!.userId), "Appointment cancelled");
  })
);
