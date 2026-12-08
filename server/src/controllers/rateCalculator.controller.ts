import type { Request, Response } from "express";
import { rateCalculatorSchema } from "../validators/rateCalculator.validator.js";
import { rateCalculatorService } from "../services/rateCalculator.service.js";
import { sendSuccess } from "../utils/apiResponse.js";

export const rateCalculatorController = {
  async calculate(req: Request, res: Response) {
    const input = rateCalculatorSchema.parse(req.body);
    const result = rateCalculatorService.calculate(input);
    sendSuccess(res, result, "Rate calculated successfully");
  },
};
