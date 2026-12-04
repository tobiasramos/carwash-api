import { Request, Response } from "express";
import { prisma } from "../config/prisma";
import * as bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export class AuthController {
  async register(req: Request, res: Response) {
    try {
      const { name, email, password, phone } = req.body;

      const userExists = await prisma.user.findUnique({ where: { email } });
      if (userExists) {
        return res.status(400).json({ message: "Este e-mail já está em uso." });
      }

      const hashedPassword = await bcrypt.hash(password, 8);

      const user = await prisma.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          phone,
          role: "CLIENT",
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          createdAt: true,
        },
      });

      return res.status(201).json({
        message: "Usuário cadastrado com sucesso!",
        user,
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ message: "Erro interno no servidor ao registrar usuário." });
    }
  }

  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        return res.status(401).json({ message: "E-mail ou senha inválidos." });
      }

      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) {
        return res.status(401).json({ message: "E-mail ou senha inválidos." });
      }

      const secret = process.env.JWT_SECRET || "default_secret";
      const token = jwt.sign({ id: user.id, role: user.role }, secret, {
        expiresIn: "7d",
      });

      return res.json({
        message: "Login realizado com sucesso!",
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ message: "Erro interno no servidor ao fazer login." });
    }
  }
}
