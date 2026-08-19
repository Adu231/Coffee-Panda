import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../services/api_service.dart';
import '../../services/cart_service.dart';
import '../../models/category_model.dart';
import '../../models/product_model.dart';
import 'product_detail_screen.dart';

class MenuScreen extends StatefulWidget {
  const MenuScreen({super.key});

  @override
  State<MenuScreen> createState() => _MenuScreenState();
}

class _MenuScreenState extends State<MenuScreen> {
  List<CategoryModel> _categories = [];
  List<ProductModel> _products = [];
  String _selectedCategoryId = 'ALL';
  String _searchQuery = '';
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadMenu();
  }

  Future<void> _loadMenu() async {
    setState(() => _isLoading = true);

    final catRes = await ApiService.get('/categories');
    final prodRes = await ApiService.get('/products');

    if (mounted) {
      setState(() {
        if (catRes['success'] == true && catRes['categories'] != null) {
          _categories = (catRes['categories'] as List).map((c) => CategoryModel.fromJson(c)).toList();
        }
        if (prodRes['success'] == true && prodRes['products'] != null) {
          _products = (prodRes['products'] as List).map((p) => ProductModel.fromJson(p)).toList();
        }
        _isLoading = false;
      });
    }
  }

  List<ProductModel> get _filteredProducts {
    return _products.where((p) {
      final matchesCategory = _selectedCategoryId == 'ALL' || p.categoryId == _selectedCategoryId;
      final matchesSearch = _searchQuery.isEmpty || p.name.toLowerCase().contains(_searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    }).toList();
  }

  @override
  Widget build(BuildContext context) {
    final cart = context.read<CartService>();

    return Scaffold(
      appBar: AppBar(title: const Text('Cafe Menu')),
      body: Column(
        children: [
          // Search Field
          Padding(
            padding: const EdgeInsets.all(12.0),
            child: TextField(
              onChanged: (val) => setState(() => _searchQuery = val),
              decoration: InputDecoration(
                hintText: 'Search food or drinks...',
                prefixIcon: const Icon(Icons.search),
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                contentPadding: const EdgeInsets.symmetric(horizontal: 16),
              ),
            ),
          ),

          // Category Chips
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 12.0),
            child: Row(
              children: [
                ChoiceChip(
                  label: const Text('All Items'),
                  selected: _selectedCategoryId == 'ALL',
                  selectedColor: const Color(0xFF4A2E2B),
                  labelStyle: TextStyle(color: _selectedCategoryId == 'ALL' ? Colors.white : Colors.black),
                  onSelected: (_) => setState(() => _selectedCategoryId = 'ALL'),
                ),
                const SizedBox(width: 8),
                ..._categories.map((cat) {
                  final isSel = _selectedCategoryId == cat.id;
                  return Padding(
                    padding: const EdgeInsets.only(right: 8.0),
                    child: ChoiceChip(
                      label: Text(cat.name),
                      selected: isSel,
                      selectedColor: const Color(0xFF4A2E2B),
                      labelStyle: TextStyle(color: isSel ? Colors.white : Colors.black),
                      onSelected: (_) => setState(() => _selectedCategoryId = cat.id),
                    ),
                  );
                }),
              ],
            ),
          ),
          const SizedBox(height: 8),

          // Product List
          Expanded(
            child: _isLoading
                ? const Center(child: CircularProgressIndicator())
                : _filteredProducts.isEmpty
                    ? const Center(child: Text('No food items found.'))
                    : ListView.builder(
                        padding: const EdgeInsets.all(12),
                        itemCount: _filteredProducts.length,
                        itemBuilder: (context, index) {
                          final p = _filteredProducts[index];
                          return Card(
                            margin: const EdgeInsets.only(bottom: 12),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                            child: ListTile(
                              leading: ClipRRect(
                                borderRadius: BorderRadius.circular(8),
                                child: Image.network(p.imageUrl, width: 60, height: 60, fit: BoxFit.cover),
                              ),
                              title: Text(p.name, style: const TextStyle(fontWeight: FontWeight.bold)),
                              subtitle: Text(
                                p.description,
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(fontSize: 12),
                              ),
                              trailing: Column(
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  Text(
                                    '\$${p.effectivePrice.toStringAsFixed(2)}',
                                    style: const TextStyle(fontWeight: FontWeight.bold, color: Color(0xFF4A2E2B)),
                                  ),
                                  const SizedBox(height: 4),
                                  InkWell(
                                    onTap: p.isAvailable
                                        ? () {
                                            cart.addToCart(p);
                                            ScaffoldMessenger.of(context).showSnackBar(
                                              SnackBar(content: Text('${p.name} added!'), duration: const Duration(seconds: 1)),
                                            );
                                          }
                                        : null,
                                    child: Container(
                                      padding: const EdgeInsets.all(4),
                                      decoration: BoxDecoration(
                                        color: p.isAvailable ? const Color(0xFFD97706) : Colors.grey,
                                        shape: BoxShape.circle,
                                      ),
                                      child: const Icon(Icons.add, color: Colors.white, size: 16),
                                    ),
                                  ),
                                ],
                              ),
                              onTap: () {
                                Navigator.push(context, MaterialPageRoute(builder: (_) => ProductDetailScreen(product: p)));
                              },
                            ),
                          );
                        },
                      ),
          ),
        ],
      ),
    );
  }
}
