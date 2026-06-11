const prisma = require('../config/database');

const userSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
  isActive: true,
  createdAt: true,
};

async function findByEmail(email) {
  return prisma.user.findUnique({ where: { email } });
}

async function findById(id) {
  return prisma.user.findUnique({
    where: { id },
    select: userSelect,
  });
}

async function create(data) {
  return prisma.user.create({
    data,
    select: userSelect,
  });
}

async function updateRefreshToken(id, refreshToken) {
  return prisma.user.update({
    where: { id },
    data: { refreshToken },
  });
}

async function findByIdWithToken(id) {
  return prisma.user.findUnique({ where: { id } });
}

module.exports = {
  findByEmail,
  findById,
  create,
  updateRefreshToken,
  findByIdWithToken,
};
