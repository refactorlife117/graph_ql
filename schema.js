import { User } from "./models/User.js";
import { Order } from "./models/Order.js";
import { GraphQLError } from 'graphql';

export const typeDefs = `#graphql
  type User {
    id: ID!
    name: String!
    email: String!
    orders: [Order]
  }

  type Order {
    id: ID!
    product: String!
    price: Float!
    user: User
  }

  type Query {
    users: [User]
    orders: [Order]
    user(id: ID!): User
    order(id: ID!): Order
  }

  type Mutation {
    createUser(name: String!, email: String!): User
    createOrder(product: String!, price: Float!, userId: ID!): Order
  }
`;

export const resolvers = {
  Query: {
    users: async () => await User.find().lean(),
    orders: async () => await Order.find().lean(),
    user: async (_, { id }) => await User.findById(id).lean(),
    order: async (_, { id }) => await Order.findById(id).lean(),
  },

  Mutation: {
    createUser: async (_, { name, email }) => {
      const user = await User.create({ name, email });
      return { id: user._id, ...user.toObject() };
    },

    createOrder: async (_, { product, price, userId }) => {
      // Find the user by their ID.
      const user = await User.findById(userId);

      // If no user is found, throw a specific, helpful error.
      if (!user) {
        throw new GraphQLError('A user with that ID does not exist.', {
          extensions: {
            code: 'BAD_USER_INPUT',
            invalidArgs: { userId },
          },
        });
      }

      // If the user exists, proceed to create the order.
      const order = await Order.create({ product, price, userId });
      return { id: order._id, ...order.toObject() };
    },
  },

  User: {
    orders: async (parent) => await Order.find({ userId: parent.id }).lean(),
  },

  Order: {
user: async (parent) => {
      // --- START DIAGNOSTIC LOGGING ---
      console.log('--- Attempting to resolve the user field for an Order ---');
      console.log('The parent (order) object is:', parent);
      console.log('The userId from the parent is:', parent.userId);
      console.log('The type of userId is:', typeof parent.userId);
      // --- END DIAGNOSTIC LOGGING ---

      // This is the line that is failing
      const foundUser = await User.findById(parent.userId).lean();

      console.log('Result of User.findById:', foundUser);
        if (foundUser) {
      return {
        id: foundUser._id,
        ...foundUser
      };
    }
    return null;
    },
  },
};