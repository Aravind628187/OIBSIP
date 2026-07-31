import { imageLibrary } from './imageLibrary';

const names = ['Margherita Royale','Farmhouse Harvest','Veggie Supreme','Paneer Tikka Ember','Cheese Burst Bliss','Mushroom Truffle','Corn & Cheese','Mexican Green Wave','Peri Peri Inferno','BBQ Chicken','Chicken Tikka','Pepperoni Classic','Meat Lovers','Hawaiian Sunset','Four Cheese','Mediterranean','Spinach & Feta','Garlic Cheese','Truffle Mushroom','Classic Italian','Tomato Basil','Jalapeño Fire','Olive Special','Pesto Garden','Schezwan Paneer','Tandoori Chicken','Butter Chicken','Seafood Marina','Vegan Garden','Craft Your Own'];
const descriptions = ['San Marzano tomato, fior di latte and fresh basil.','Garden vegetables, mozzarella and a fragrant herb finish.','A generous medley of crisp vegetables and molten cheese.','Smoky paneer tikka, peppers and spiced onion.','A molten cheese core with our signature tomato sauce.'];

export const pizzas = names.map((name, index) => ({
  id: String(index + 1), name, description: descriptions[index % descriptions.length],
  category: index > 8 && index < 14 || index > 24 && index < 29 ? 'Non-Vegetarian' : 'Vegetarian',
  price: 249 + (index % 6) * 55, discountPrice: index % 3 === 0 ? 229 + (index % 6) * 50 : null,
  image: imageLibrary.pizzas[index], gallery: [imageLibrary.pizzas[index], imageLibrary.pizzas[(index + 7) % 30], imageLibrary.pizzas[(index + 13) % 30]],
  thumbnail: imageLibrary.pizzas[index], categoryImage: imageLibrary.categories[index % 8],
  rating: Number((4.2 + (index % 8) / 10).toFixed(1)), reviews: 48 + index * 17, featured: index < 8, spicy: index % 4 === 0,
}));

export const categories = ['Vegetarian','Non-Vegetarian','Cheese Lovers','Spicy Pizzas','Premium Pizzas','Budget Pizzas','Best Sellers','Build Your Own'].map((name, index) => ({ name, image: imageLibrary.categories[index], bannerImage: imageLibrary.hero[index] }));

const ingredientNames = ['Hand-Tossed','Thin Crust','Cheese Burst','Whole Wheat','Gluten-Free','Tomato Basil','Spicy Red','Barbecue','Pesto','White Garlic','Mozzarella','Cheddar','Parmesan','Vegan Cheese','Onion','Tomato','Capsicum','Mushroom','Corn','Jalapeño','Black Olive','Paneer','Pineapple','Spinach','Chicken'];
export const ingredients = ingredientNames.map((name, index) => ({ id: index + 1, name, image: imageLibrary.ingredients[index], category: index < 5 ? 'Base' : index < 10 ? 'Sauce' : index < 14 ? 'Cheese' : 'Topping', price: index < 10 ? 0 : 25 + (index % 5) * 15, stock: index % 9 === 0 ? 0 : 20 + index * 3 }));

export const offers = ['Buy One, Craft One','Weekend Feast','Family Table','Student Slice','Free Delivery','First Bite','Festival Feast','Midnight Cravings'].map((title, index) => ({ title, code: ['CRAFT2','WEEKEND25','FAMILY499','STUDENT15','RIDEFREE','HELLO20','FEAST30','NIGHTOWL'][index], image: imageLibrary.offers[index], expiry: 'Limited time' }));
