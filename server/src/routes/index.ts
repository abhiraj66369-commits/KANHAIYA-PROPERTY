import { Router } from "express";
import { sendSuccess } from "../utils/apiResponse.js";
import { authRouter } from "./auth.routes.js";
import { rateCalculatorRouter } from "./rateCalculator.routes.js";
import { landRecordsRouter } from "./landRecords.routes.js";
import { propertyRouter, applicationRouter } from "./property.routes.js";
import { documentRouter } from "./document.routes.js";
import { dashboardRouter } from "./dashboard.routes.js";
import { adminRouter } from "./admin.routes.js";
import { paymentRouter } from "./payment.routes.js";
import { appointmentRouter } from "./appointment.routes.js";
import { certificateRouter } from "./certificate.routes.js";
import { notificationRouter } from "./notification.routes.js";
import { aiRouter } from "./ai.routes.js";
import { blogRouter } from "./blog.routes.js";
import { landingRouter } from "./landing.routes.js";
import { supportRouter } from "./support.routes.js";
import { userRouter } from "./users.routes.js";

export const apiRouter = Router();

apiRouter.get("/", (_req, res) => {
  sendSuccess(res, { name: "KANHAIYA API", version: "v1" }, "API is live");
});

apiRouter.use("/auth", authRouter);
apiRouter.use("/rate-calculator", rateCalculatorRouter);
apiRouter.use("/land-records", landRecordsRouter);
apiRouter.use("/properties", propertyRouter);
apiRouter.use("/applications", applicationRouter);
apiRouter.use("/documents", documentRouter);
apiRouter.use("/dashboard", dashboardRouter);
apiRouter.use("/admin", adminRouter);
apiRouter.use("/payments", paymentRouter);
apiRouter.use("/appointments", appointmentRouter);
apiRouter.use("/certificates", certificateRouter);
apiRouter.use("/notifications", notificationRouter);
apiRouter.use("/ai", aiRouter);
apiRouter.use("/blog", blogRouter);
apiRouter.use("/landing", landingRouter);
apiRouter.use("/support", supportRouter);
apiRouter.use("/users", userRouter);

// Phase 6: tests, docs, CI/CD, Docker hardening, final audit, ZIP packaging
