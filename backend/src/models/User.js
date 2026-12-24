const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const User = sequelize.define(
  "User",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    avatarUrl: { type: DataTypes.TEXT, allowNull: true },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
    phoneVerifiedAt: { type: DataTypes.DATE, allowNull: true },
  },
  { tableName: "users", underscored: true },
);

function serializeUser(user) {
  if (!user) return null;
  const json = user.toJSON();
  return {
    id: json.id,
    name: json.name,
    phone: json.phone,
    email: json.email,
    avatarUrl: json.avatarUrl,
    phoneVerifiedAt: json.phoneVerifiedAt,
    createdAt: json.createdAt,
  };
}

module.exports = { User, serializeUser };