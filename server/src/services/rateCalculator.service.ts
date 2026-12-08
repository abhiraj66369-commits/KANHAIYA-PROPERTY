import { AppError } from "../middlewares/errorHandler.js";
import { DISTRICT_MARKET_RATE, STAMP_DUTY_RATE, REGISTRATION_FEE_RATE } from "../../../shared/constants/locations.js";
import { PROPERTY_TYPE_RATE_MULTIPLIER } from "../../../shared/constants/fees.js";
import type { RateCalculatorInput } from "../validators/rateCalculator.validator.js";

export const rateCalculatorService = {
  calculate(input: RateCalculatorInput) {
    const baseRate = DISTRICT_MARKET_RATE[input.district];
    if (!baseRate) {
      throw new AppError(`No market rate configured for district "${input.district}"`, 400);
    }

    const multiplier = PROPERTY_TYPE_RATE_MULTIPLIER[input.propertyType] ?? 1;
    const marketRatePerSqFt = Math.round(baseRate * multiplier);
    const propertyValue = Math.round(marketRatePerSqFt * input.areaSqFt);
    const stampDuty = Math.round(propertyValue * STAMP_DUTY_RATE);
    const registrationCharges = Math.round(propertyValue * REGISTRATION_FEE_RATE);
    const totalPayable = propertyValue > 0 ? stampDuty + registrationCharges : 0;

    return {
      marketRatePerSqFt,
      propertyValue,
      stampDuty,
      registrationCharges,
      totalPayable,
      stampDutyRatePercent: STAMP_DUTY_RATE * 100,
      registrationFeeRatePercent: REGISTRATION_FEE_RATE * 100,
    };
  },
};
