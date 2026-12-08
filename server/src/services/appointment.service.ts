import { prisma } from "../config/prisma.js";
import { AppError } from "../middlewares/errorHandler.js";
import type { z } from "zod";
import type { bookAppointmentSchema } from "../validators/appointment.validator.js";

type BookInput = z.infer<typeof bookAppointmentSchema>;

async function generateTokenNumber(officeName: string, appointmentDate: Date) {
  const dayStart = new Date(appointmentDate);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(dayStart);
  dayEnd.setDate(dayEnd.getDate() + 1);

  const countToday = await prisma.appointment.count({
    where: { officeName, appointmentDate: { gte: dayStart, lt: dayEnd } },
  });

  const officeCode = officeName.slice(0, 3).toUpperCase();
  const dateCode = `${dayStart.getFullYear()}${String(dayStart.getMonth() + 1).padStart(2, "0")}${String(dayStart.getDate()).padStart(2, "0")}`;
  return `${officeCode}-${dateCode}-${String(countToday + 1).padStart(3, "0")}`;
}

export const appointmentService = {
  async book(input: BookInput, userId: string) {
    const application = await prisma.application.findUnique({ where: { id: input.applicationId } });
    if (!application) throw new AppError("Application not found", 404);
    if (application.applicantId !== userId) throw new AppError("You do not have access to this application", 403);

    const existing = await prisma.appointment.findFirst({
      where: { applicationId: input.applicationId, status: { in: ["BOOKED", "CONFIRMED"] } },
    });
    if (existing) throw new AppError("An appointment is already booked for this application", 409);

    const tokenNumber = await generateTokenNumber(input.officeName, input.appointmentDate);

    const appointment = await prisma.appointment.create({
      data: {
        applicationId: input.applicationId,
        userId,
        officeName: input.officeName,
        appointmentDate: input.appointmentDate,
        timeSlot: input.timeSlot,
        tokenNumber,
        status: "BOOKED",
      },
    });

    await prisma.applicationTimeline.create({
      data: {
        applicationId: input.applicationId,
        status: application.status,
        remarks: `Appointment booked: ${tokenNumber} at ${input.officeName}`,
      },
    });

    return appointment;
  },

  async myAppointments(userId: string) {
    return prisma.appointment.findMany({ where: { userId }, orderBy: { appointmentDate: "desc" } });
  },

  async cancel(appointmentId: string, userId: string) {
    const appointment = await prisma.appointment.findUnique({ where: { id: appointmentId } });
    if (!appointment) throw new AppError("Appointment not found", 404);
    if (appointment.userId !== userId) throw new AppError("You do not have access to this appointment", 403);

    return prisma.appointment.update({ where: { id: appointmentId }, data: { status: "CANCELLED" } });
  },
};
