const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Inquiry = sequelize.define(
  "Inquiry",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    car: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    notes: {
      type: DataTypes.TEXT,
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "new",
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "user_id",
    },
    carId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "car_id",
    },
    carUuid: {
      type: DataTypes.UUID,
      allowNull: true,
      field: "car_uuid",
    },
  },
  {
    tableName: "inquiries",
  },
);

module.exports = { Inquiry };
