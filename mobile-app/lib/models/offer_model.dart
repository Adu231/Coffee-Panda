class OfferModel {
  final String id;
  final String title;
  final String code;
  final String description;
  final String discountType; // PERCENTAGE, FIXED
  final double discountValue;
  final double minOrderAmount;
  final double maxDiscountAmount;
  final bool isActive;

  OfferModel({
    required this.id,
    required this.title,
    required this.code,
    required this.description,
    required this.discountType,
    required this.discountValue,
    required this.minOrderAmount,
    required this.maxDiscountAmount,
    required this.isActive,
  });

  factory OfferModel.fromJson(Map<String, dynamic> json) {
    return OfferModel(
      id: json['id'] ?? json['_id'] ?? '',
      title: json['title'] ?? '',
      code: json['code'] ?? '',
      description: json['description'] ?? '',
      discountType: json['discountType'] ?? 'PERCENTAGE',
      discountValue: (json['discountValue'] ?? 0).toDouble(),
      minOrderAmount: (json['minOrderAmount'] ?? 0).toDouble(),
      maxDiscountAmount: (json['maxDiscountAmount'] ?? 0).toDouble(),
      isActive: json['isActive'] ?? true,
    );
  }
}
