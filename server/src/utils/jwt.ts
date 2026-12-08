import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";

export interface AccessTokenPayload {
  userId: string;
  roleName: string;
  permissions: string[];
}

export interface RefreshTokenPayload {
  userId: string;
  sessionId: string;
}

export function signAccessToken(payload: AccessTokenPayload) {
  const options: SignOptions = { expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions["expiresIn"] };
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, options);
}

export function signRefreshToken(payload: RefreshTokenPayload) {
  const options: SignOptions = { expiresIn: env.JWT_REFRESH_EXPIRES_IN as SignOptions["expiresIn"] };
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, options);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshTokenPayload;
}

export interface OAuthTokenBase {
  purpose: "google_state" | "google_login" | "google_register";
}

export function signOAuthToken<T extends OAuthTokenBase>(payload: T, expiresIn: SignOptions["expiresIn"]) {
  return jwt.sign(payload, env.COOKIE_SECRET, { expiresIn });
}

export function verifyOAuthToken<T extends OAuthTokenBase>(token: string, expectedPurpose: T["purpose"]): T {
  const decoded = jwt.verify(token, env.COOKIE_SECRET) as T;
  if (decoded.purpose !== expectedPurpose) {
    throw new Error("Invalid OAuth token purpose");
  }
  return decoded;
}
