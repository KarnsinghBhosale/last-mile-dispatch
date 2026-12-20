import 'dotenv/config';

function requireSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < 32) {
    throw new Error('Set JWT_SECRET in backend/.env to a random value of at least 32 characters.');
  }
  return secret;
}

export const JWT_SECRET = requireSecret();
