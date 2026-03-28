export interface Pet {
  id: string;
  name: string;
  species: 'Dog' | 'Cat' | 'Other';
  breed: string;
  age: string;
  description: string;
  image_url: string;
  shelter_id: string;
  status: 'Available' | 'Adopted';
  created_at: string;
  shelters?: Shelter;
}

export interface Shelter {
  id: string;
  name: string;
  whatsapp_number: string;
  location: string;
  email: string;
}
