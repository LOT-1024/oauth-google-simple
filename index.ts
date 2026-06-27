import dotenv from "dotenv";
import express, { type Request, type Response } from "express";
import session from "express-session";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import cors from "cors"

dotenv.config();

const app = express();

app.use(cors({
  "origin": "http://127.0.0.1:5500"
}))

app.use(
  session({
    secret: process.env.SESSION_SECRET || "secret",
    resave: false,
    saveUninitialized: false,
  }),
);

app.use(passport.initialize());
app.use(passport.session());

interface User {
  id: string;
  name: string;
  email?: string;
  picture?: string;
}

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL: "http://localhost:3000/auth/google/callback",
    },
    (_accessToken, _refreshToken, profile, done) => {
      const user: User = {
        id: profile.id,
        name: profile.displayName,
        email: profile.emails?.[0]?.value,
        picture: profile.photos?.[0]?.value,
      };

      done(null, user);
    },
  ),
);

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user: Express.User, done) => {
  done(null, user);
});

app.get("/", (_req: Request, res: Response) => {
  res.send(`
    <h1>Google OAuth Demo</h1>
    <a href="/auth/google">Login with Google</a>
  `);
});

app.get(
  "/auth/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  }),
);

app.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    failureRedirect: "/",
  }),
  (_req: Request, res: Response) => {
    res.redirect("/profile");
  },
);

app.get("/profile", (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    return res.redirect("/");
  }

  return res.json(req.user);
});

app.get("/logout", (req: Request, res: Response, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }

    res.redirect("/");
  });
});

app.get("/test", (_req: Request, res: Response) => {
  res.status(200).send("Received GET")
})

app.listen(3000, () => {
  console.log("Server running on port 3000");
});