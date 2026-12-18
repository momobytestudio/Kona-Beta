const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');
class RPGInventory extends BaseModel {
 static init(sequelize) {
  super.init({ userId:{type:DataTypes.STRING(20),primaryKey:true}, itemId:{type:DataTypes.STRING(48),primaryKey:true}, quantity:{type:DataTypes.INTEGER,defaultValue:1}, equipped:{type:DataTypes.BOOLEAN,defaultValue:false} },{sequelize,modelName:'RPGInventory',tableName:'rpg_inventory'});
  return this;
 }
}
module.exports=RPGInventory;