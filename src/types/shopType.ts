import { UserType } from "./userType";

export interface ShopType {
  _id: string;
  name: string;
  description: string;
  bio: string;
  startYear: number;
  image: string;
  products: any[]; // Bạn có thể thay 'any' bằng 'ProductType[]' nếu đã có định nghĩa
  averageStarRating: number;
  followers: string[]; // hoặc: UserType[] nếu có định nghĩa user
  ratings: any[]; // Nếu có type cụ thể, nên thay any
  createdAt: string;
  updatedAt: string;
  user: any;
}

export const InitialShop: ShopType = {
  _id: "",
  name: "",
  image: "",
  description: "",
  bio: "",
  startYear: 1978,
  products: [],
  averageStarRating: 0,
  followers: [],
  ratings: [],
  createdAt: "",
  updatedAt: "",
  user: {
    _id: "",
    email: "",
    phone: "",
    username: "",
    avatar: "",
    fullname: {
      firstname: "",
      lastname: "",
    },
  },
};
