export function generateUniqueUser(vuId, iterId) {
  const uniqueSuffix = `${Date.now()}_vu${vuId}_it${iterId}_${Math.floor(Math.random() * 100000)}`;
  return {
    name: `QA User ${uniqueSuffix}`,
    email: `qa.${uniqueSuffix}@testlab.local`,
    password: 'Password@123',
  };
}

export function randomSleep(min = 0.5, max = 1.5) {
  return min + Math.random() * (max - min);
}