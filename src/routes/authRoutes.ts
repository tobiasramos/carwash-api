import { Router } from "express";
import { AuthController } from "../controllers/authController";
import { validateBody } from "../middlewares/validateMiddleware";
import { registerSchema, loginSchema } from "../schemas/authSchema";

const router = Router();
const authController = new AuthController();

router.post("/register", validateBody(registerSchema), authController.register);

router.post("/login", validateBody(loginSchema), authController.login);

export default router;
