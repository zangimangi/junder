export type Profile = {
  id: number;
  name: string;
  age: number;
  bio: string;
  image: string;
  matchRate: number;
  distanceKm: number;
  tags: string[];
  replies: string[];
};

export type MyProfile = {
  name: string;
  age: number;
  bio: string;
  tags: string[];
};
