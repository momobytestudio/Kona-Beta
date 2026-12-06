const { DataTypes } = require('sequelize');
const sequelize = require('../sequelize');

const UpdateNotice = sequelize.define('UpdateNotice', {
    userId: {
        type: DataTypes.STRING,
        primaryKey: true,
        allowNull: false
    },
    lastUpdateId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    tableName: 'kona_update_notices',
    timestamps: true
});

module.exports = UpdateNotice;
