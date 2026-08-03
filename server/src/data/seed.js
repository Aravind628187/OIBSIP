import 'dotenv/config';
import mongoose from 'mongoose';
import { Ingredient, Pizza, User } from '../models/index.js';
import bcrypt from 'bcryptjs';

const photo=(id,index)=>`https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=82&ixid=crustcraft-seed-${index}`;
const ids=['photo-1574071318508-1cdbab80d002','photo-1565299624946-b28f40a0ae38','photo-1579751626657-72bc17010498','photo-1594007654729-407eedc4be65','photo-1571407970349-bc81e7e96d47','photo-1566843972142-a7fcb70de55a','photo-1593560708920-61dd98c46a4e','photo-1576458088443-04a19bb13da6','photo-1595854341625-f33ee10dbf94','photo-1628840042765-356cda07504e','photo-1585238342024-78d387f4a707','photo-1548365328-8b849e6f9c3e','photo-1593504049359-74330189a345','photo-1534308983496-4fabb1a015ee','photo-1571066811602-716837d681de'];
const names=['Margherita Royale','Farmhouse Harvest','Veggie Supreme','Paneer Tikka Ember','Cheese Burst Bliss','Mushroom Truffle','Corn & Cheese','Mexican Green Wave','Peri Peri Inferno','BBQ Chicken','Chicken Tikka','Pepperoni Classic','Meat Lovers','Hawaiian Sunset','Four Cheese','Mediterranean','Spinach & Feta','Garlic Cheese','Truffle Mushroom','Classic Italian','Tomato Basil','Jalapeño Fire','Olive Special','Pesto Garden','Schezwan Paneer','Tandoori Chicken','Butter Chicken','Seafood Marina','Vegan Garden','Craft Your Own'];
const ingredientNames=['Hand-Tossed','Thin Crust','Cheese Burst','Whole Wheat','Gluten-Free','Tomato Basil','Spicy Red','Barbecue','Pesto','White Garlic','Mozzarella','Cheddar','Parmesan','Vegan Cheese','Onion','Tomato','Capsicum','Mushroom','Corn','Jalapeño','Black Olive','Paneer','Pineapple','Spinach','Chicken'];

async function seed(){
  await mongoose.connect(process.env.MONGO_URI||'mongodb://localhost:27017/crustcraft');
  await Promise.all([Pizza.deleteMany({}),Ingredient.deleteMany({})]);
  await Pizza.insertMany(names.map((name,index)=>({name,slug:name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),description:'Slow-fermented artisan crust with premium toppings and our house-made sauce.',category:index>8&&index<14||index>24&&index<29?'Non-Vegetarian':'Vegetarian',price:249+(index%6)*55,discountPrice:index%3===0?229+(index%6)*50:null,image:photo(ids[index%ids.length],index),gallery:[photo(ids[index%ids.length],index),photo(ids[(index+4)%ids.length],index+30),photo(ids[(index+8)%ids.length],index+60)],thumbnail:photo(ids[index%ids.length],index),categoryImage:photo(ids[(index+2)%ids.length],index+90),isVegetarian:!(index>8&&index<14||index>24&&index<29),sizes:['Regular','Medium','Large'],crusts:['Hand-Tossed','Thin Crust','Cheese Burst'],ingredients:['Mozzarella','House sauce','Herbs'],rating:4.2+(index%8)/10,reviewCount:48+index*17,featured:index<8})));
  await Ingredient.insertMany(ingredientNames.map((name,index)=>({name,image:photo(ids[(index+5)%ids.length],index+120),category:index<5?'Base':index<10?'Sauce':index<14?'Cheese':'Topping',price:index<10?0:25+(index%5)*15,stock:index%9===0?0:20+index*3,reorderLevel:12})));
  const demoUsers = [
    { name: 'CrustCraft Admin', email: 'admin@crustcraft.in', phone: '+916281875741', password: 'Admin@12345', role: 'admin' },
    { name: 'CrustCraft Member', email: 'member@crustcraft.in', phone: '+916281875741', password: 'Member@12345', role: 'user' },
  ];
  for (const demoUser of demoUsers) {
    if (!await User.exists({ email: demoUser.email })) {
      await User.create({ ...demoUser, password: await bcrypt.hash(demoUser.password, 12), isVerified: true });
    }
  }
  console.log(`Seeded ${names.length} pizzas and ${ingredientNames.length} ingredients.`);await mongoose.disconnect();
}
seed().catch(error=>{console.error(error);process.exit(1)});
