const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const userRepository = require('../repositories/user.repository');
const { UnauthorizedError, ConflictError } = require('../utils/errors');

function generateTokens(user) {
  const payload = { id: user.id, email: user.email, role: user.role };
  const accessToken = jwt.sign(payload, config.jwt.accessSecret, {
    expiresIn: config.jwt.accessExpiresIn,
  });
  const refreshToken = jwt.sign({ id: user.id }, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn,
  });
  return { accessToken, refreshToken };
}

async function register({ email, password, name, role }) {
  const existing = await userRepository.findByEmail(email);
  if (existing) throw new ConflictError('Email already registered');

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await userRepository.create({
    email,
    password: hashedPassword,
    name,
    role,
  });

  const tokens = generateTokens(user);
  await userRepository.updateRefreshToken(user.id, tokens.refreshToken);

  return { user, ...tokens };
}

async function login({ email, password }) {
  const user = await userRepository.findByEmail(email);
  if (!user || !user.isActive) {
    throw new UnauthorizedError('Invalid credentials');
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new UnauthorizedError('Invalid credentials');

  const tokens = generateTokens(user);
  await userRepository.updateRefreshToken(user.id, tokens.refreshToken);

  const { password: _, refreshToken: __, ...safeUser } = user;
  return { user: safeUser, ...tokens };
}

async function refresh(refreshToken) {
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);
  } catch {
    throw new UnauthorizedError('Invalid refresh token');
  }

  const user = await userRepository.findByIdWithToken(decoded.id);
  if (!user || !user.isActive || user.refreshToken !== refreshToken) {
    throw new UnauthorizedError('Invalid refresh token');
  }

  const tokens = generateTokens(user);
  await userRepository.updateRefreshToken(user.id, tokens.refreshToken);
  return tokens;
}

async function logout(userId) {
  await userRepository.updateRefreshToken(userId, null);
}

module.exports = { register, login, refresh, logout };
