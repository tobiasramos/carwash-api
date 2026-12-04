import { Request, Response, NextFunction } from 'express';

export const ensureAdmin = (req: Request, res: Response, next: NextFunction) => {
  const userRole = req.userRole;

  if (userRole !== 'ADMIN') {
    return res.status(403).json({ message: "Acesso negado. Apenas administradores podem executar esta ação." });
  }

  return next();
};