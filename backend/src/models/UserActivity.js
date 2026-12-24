const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const ACTIVITY_TYPES = [
  "price_estimate",
  "saved_car",
  "viewed_car",
  "inquiry",
];

const UserActivity = sequelize.define(
  "UserActivity",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    type: {
      type: DataTypes.STRING(32),
      allowNull: false,
      validate: { isIn: [ACTIVITY_TYPES] },
    },
    carId: { type: DataTypes.INTEGER, allowNull: true },
    carUuid: { type: DataTypes.UUID, allowNull: true },
    carSlug: { type: DataTypes.STRING, allowNull: true },
    carLabel: { type: DataTypes.STRING, allowNull: true },
    meta: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
  },
  { tableName: "user_activities", underscored: true },
);

module.exports = { UserActivity, ACTIVITY_TYPES };