import { z } from "zod";

export const bookAppointmentSchema = z.object({
  applicationId: z.string().uuid(),
  officeName: z.string().min(2, "Select a registration office"),
  appointmentDate: z.coerce.date().refine((d) => d.getTime() > Date.now(), "Appointment date must be in the future"),
  timeSlot: z.string().min(1, "Select a time slot"),
});
