const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');
class RPGItem extends BaseModel {
 static init(sequelize) {
  super.init({ itemId:{type:DataTypes.STRING(48),primaryKey:true}, name:{type:DataTypes.STRING(80),allowNull:false}, description:{type:DataTypes.STRING(255),allowNull:false}, rarity:{type:DataTypes.STRING(16),allowNull:false}, category:{type:DataTypes.STRING(16),allowNull:false}, attack:{type:DataTypes.INTEGER,defaultValue:0}, defense:{type:DataTypes.INTEGER,defaultValue:0}, weight:{type:DataTypes.INTEGER,defaultValue:1} },{sequelize,modelName:'RPGItem',tableName:'rpg_items'});
  return this;
 }
}
module.exports=RPGItem;