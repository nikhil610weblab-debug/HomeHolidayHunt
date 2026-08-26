"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Home extends Model {
    static associate(models) {
      Home.belongsTo(models.User, { foreignKey: "ownerId", as: "owner" });
      Home.belongsTo(models.Event, { foreignKey: "eventId", as: "event" });
      Home.hasMany(models.TourStop, { foreignKey: "homeId", as: "tourStops" });
      Home.hasMany(models.Message, { foreignKey: "homeId", as: "messages", onDelete: "CASCADE" });
      Home.hasOne(models.Nomination, { foreignKey: "homeId", as: "sourceNomination" });
    }
  }

  Home.init(
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      address: { type: DataTypes.STRING(255), allowNull: false },
      city: { type: DataTypes.STRING(120), allowNull: false },
      state: { type: DataTypes.STRING(120), allowNull: false },
      lat: { type: DataTypes.DOUBLE, allowNull: false },
      lng: { type: DataTypes.DOUBLE, allowNull: false },
      title: { type: DataTypes.STRING(180) },
      description: { type: DataTypes.TEXT },
      photoUrl: { type: DataTypes.STRING(500), field: "photo_url" },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: "is_active" },
      ratingAvg: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0, field: "rating_avg" },
      ratingCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: "rating_count" },
      slug: { type: DataTypes.STRING(220), allowNull: false, unique: true },
      ownerId: { type: DataTypes.UUID, field: "owner_id" },
      eventId: { type: DataTypes.UUID, field: "event_id" },
    },
    {
      sequelize,
      modelName: "Home",
      tableName: "homes",
      underscored: true,
    }
  );

  return Home;
};