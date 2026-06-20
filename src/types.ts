export interface User {
  uid: string;
  name: string;
  email: string;
  photoURL?: string;
  bio?: string;
  skills?: string[];
  location?: string;
  role?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhoto?: string;
  title: string;
  category: string;
  description: string;
  imageURL?: string;
  source: 'feed' | 'marketplace' | 'post';
  createdAt: string;
}

export interface Message {
  id: string;
  from: string;
  to: string;
  text: string;
  createdAt: string;
}

export interface CompactUser {
  uid: string;
  name: string;
  email: string;
  role?: string;
  photoURL?: string;
  skills?: string[];
  location?: string;
}
