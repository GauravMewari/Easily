export const users = [];

export const addUser = (userData) => {
  const newUser = {
    id: users.length + 1,
    name: userData.name,
    email: userData.email,
    password: userData.password,
  };
  users.push(newUser);
  return newUser;
};

export const findUserByEmail = (email) => users.find((u) => u.email === email);
