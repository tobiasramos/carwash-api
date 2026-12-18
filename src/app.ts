import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes";
import vehicleRoutes from "./routes/vehicleRoutes";
import serviceRoutes from "./routes/serviceRoutes";
import appointmentRoutes from "./routes/appointmentRoutes";

export const app = express();

const allowedOrigins = [
  "http://localhost:3000",
  "https://carwash-web-xi.vercel.app",
  process.env.FRONTEND_URL?.replace(/\/$/, ""),
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      const cleanOrigin = origin.replace(/\/$/, "");
      const isAllowedList = allowedOrigins.includes(cleanOrigin);
      const isVercelPreview =
        /^https:\/\/carwash-[a-z0-9-]+-tobias-ramos-projects\.vercel\.app$/.test(
          "https://carwash-amxpvjz51-tobias-ramos-projects.vercel.app",
        );

      if (isAllowedList || isVercelPreview) {
        return callback(null, true);
      }

      return callback(null, false);
    },
    credentials: true,
  }),
);

app.use(express.json());

app.use("/auth", authRoutes);
app.use("/vehicles", vehicleRoutes);
app.use("/services", serviceRoutes);
app.use("/appointments", appointmentRoutes);

app.get("/", (req, res) => {
  return res.json({ message: "API do Lava-Rápido rodando com sucesso! 🚗💨" });
});
