class ProductModel {
  final String id;
  final String name;
  final String description;
  final String categoryId;
  final String categoryName;
  final double price;
  final double discountPrice;
  final String imageUrl;
  final bool isAvailable;
  final bool isFeatured;
  final int preparationTimeMinutes;

  ProductModel({
    required this.id,
    required this.name,
    required this.description,
    required this.categoryId,
    required this.categoryName,
    required this.price,
    required this.discountPrice,
    required this.imageUrl,
    required this.isAvailable,
    required this.isFeatured,
    required this.preparationTimeMinutes,
  });

  double get effectivePrice => (discountPrice > 0 && discountPrice < price) ? discountPrice : price;

  factory ProductModel.fromJson(Map<String, dynamic> json) {
    String catId = '';
    String catName = '';

    if (json['category'] != null) {
      if (json['category'] is Map) {
        catId = json['category']['_id'] ?? json['category']['id'] ?? '';
        catName = json['category']['name'] ?? '';
      } else {
        catId = json['category'].toString();
      }
    }
    if (catName.isEmpty && json['categoryName'] != null) {
      catName = json['categoryName'].toString();
    }

    return ProductModel(
      id: json['id'] ?? json['_id'] ?? '',
      name: json['name'] ?? '',
      description: json['description'] ?? '',
      categoryId: catId.isNotEmpty ? catId : (json['categoryId'] ?? ''),
      categoryName: catName,
      price: (json['price'] ?? 0).toDouble(),
      discountPrice: (json['discountPrice'] ?? 0).toDouble(),
      imageUrl: json['imageUrl'] ?? 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085',
      isAvailable: json['isAvailable'] ?? true,
      isFeatured: json['isFeatured'] ?? false,
      preparationTimeMinutes: json['preparationTimeMinutes'] ?? 10,
    );
  }
}
