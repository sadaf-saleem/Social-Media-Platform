const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');
const Post = require('./models/Post');

// Load environment variables
dotenv.config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/socialmedia');
    console.log('✅ MongoDB connected for seeding');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

// Seed users
const seedUsers = async () => {
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // Create or update sadaf user
    let sadaf = await User.findOne({ username: 'sadaf' });
    const sadafProfilePic =
      'https://media.craiyon.com/2023-05-24/99a5731a5fa6414e8316028aa14ccf23.webp';

    if (sadaf) {
      sadaf.profilePicture = sadafProfilePic;
      sadaf.bio = 'Web Developer | Creative Mind | React Enthusiast';
      sadaf.followers = [];
      sadaf.following = [];
      sadaf.postsCount = 0;
      await sadaf.save();
      console.log('✅ User sadaf updated!');
    } else {
      sadaf = new User({
        username: 'sadaf',
        email: 'sadaf@example.com',
        password: hashedPassword,
        name: 'Sadaf',
        bio: 'Web Developer | Creative Mind | React Enthusiast',
        profilePicture: sadafProfilePic,
        followers: [],
        following: [],
        postsCount: 0
      });
      await sadaf.save();
      console.log('✅ User sadaf created!');
    }

    console.log('📧 Email: sadaf@example.com');
    console.log('🔑 Password: password123');

    // Create or update wasif user
    let wasif = await User.findOne({ username: 'wasif' });
    const wasifProfilePic =
      'https://images.steamusercontent.com/ugc/954094572048710952/F3150C56E08A33A090AD50536C1F0A31979B1C24/';

    if (wasif) {
      wasif.profilePicture = wasifProfilePic;
      await wasif.save();
      console.log('✅ User wasif updated!');
    } else {
      wasif = new User({
        username: 'wasif',
        email: 'wasif@example.com',
        password: hashedPassword,
        name: 'Wasif',
        profilePicture: wasifProfilePic
      });
      await wasif.save();
      console.log('✅ User wasif created!');
    }

    // Create or update aqib user
    let aqib = await User.findOne({ username: 'aqib' });
    const aqibProfilePic =
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTGD6pEacEYyCneitxPI_wJlSfdYVWuSDX5lQ&s';

    if (aqib) {
      aqib.profilePicture = aqibProfilePic;
      await aqib.save();
      console.log('✅ User aqib updated!');
    } else {
      aqib = new User({
        username: 'aqib',
        email: 'aqib@example.com',
        password: hashedPassword,
        name: 'Aqib',
        profilePicture: aqibProfilePic
      });
      await aqib.save();
      console.log('✅ User aqib created!');
    }

    // Delete all other users except these
    const deletedUsers = await User.deleteMany({
      username: { $nin: ['sadaf', 'wasif', 'aqib'] }
    });
    console.log(`✅ Deleted ${deletedUsers.deletedCount} other user(s)`);

    return { sadaf, wasif, aqib };

  } catch (error) {
    console.error('❌ Error seeding users:', error.message);
    throw error;
  }
};

// Seed posts
const seedPosts = async () => {
  try {
    await Post.deleteMany({});
    await User.updateMany({}, { $set: { postsCount: 0 } });
    console.log('✅ Posts cleaned & counts reset');
  } catch (error) {
    console.error('❌ Error seeding posts:', error.message);
    throw error;
  }
};

// Run seed
const runSeed = async () => {
  try {
    await connectDB();
    await seedUsers();
    await seedPosts();

    console.log('\n🎉 Seeding completed!');
    console.log('Username: sadaf');
    console.log('Password: 123456');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

runSeed();
