import type { Request, Response, NextFunction } from "express";

export function print(req: Request, res: Response, next: NextFunction) {
  console.log("Request: ", req);
  console.log("Response: ", res);

  next();
}
