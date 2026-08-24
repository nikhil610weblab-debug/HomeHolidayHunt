"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Nomination extends Model {
    static associate(models) {
      Nomination.belongsTo(models.User, { foreignKey: "nominatorId", as: "nominator" });
    }
  }

  Nomination.init(
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      address: { type: DataTypes.STRING(255), allowNull: false },
      lat: { type: DataTypes.DOUBLE },
      lng: { type: DataTypes.DOUBLE },
      notes: { type: DataTypes.TEXT },
      photoUrl: { type: DataTypes.STRING(500), field: "photo_url" },
      status: {
        type: DataTypes.ENUM("pending", "approved", "rejected"),
        allowNull: false,
        defaultValue: "pending",
      },
      nominatorId: { type: DataTypes.UUID, field: "nominator_id" },
    },
    {
      sequelize,
      modelName: "Nomination",
      tableName: "nominations",
      underscored: true,
      updatedAt: false,
    }
  );

  return Nomination;
};
