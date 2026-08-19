import 'package:flutter/material.dart';
import '../../services/api_service.dart';
import '../../models/product_model.dart';
import '../../models/category_model.dart';

class AdminMenuManagementScreen extends StatefulWidget {
  const AdminMenuManagementScreen({super.key});

  @override
  State<AdminMenuManagementScreen> createState() => _AdminMenuManagementScreenState();
}

class _AdminMenuManagementScreenState extends State<AdminMenuManagementScreen> {
  List<ProductModel> _products = [];
  List<CategoryModel> _categories = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadMenu();
  }

  Future<void> _loadMenu() async {
    setState(() => _isLoading = true);
    final prodRes = await ApiService.get('/products');
    final catRes = await ApiService.get('/categories');

    if (mounted) {
      setState(() {
        if (prodRes['success'] == true && prodRes['products'] != null) {
          _products = (prodRes['products'] as List).map((p) => ProductModel.fromJson(p)).toList();
        }
        if (catRes['success'] == true && catRes['categories'] != null) {
          _categories = (catRes['categories'] as List).map((c) => CategoryModel.fromJson(c)).toList();
        }
        _isLoading = false;
      });
    }
  }

  Future<void> _toggleAvailability(String productId) async {
    final res = await ApiService.patch('/products/$productId/toggle-availability', {});
    if (mounted) {
      if (res['success'] == true) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(res['message'] ?? 'Status updated')));
        _loadMenu();
      }
    }
  }

  void _showAddProductDialog() {
    final nameCtrl = TextEditingController();
    final descCtrl = TextEditingController();
    final priceCtrl = TextEditingController();
    final imgCtrl = TextEditingController(text: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93');
    String selectedCatId = _categories.isNotEmpty ? _categories.first.id : 'cat_01';

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Add New Food Item'),
        content: SingleChildScrollView(
          child: Column(
            children: [
              TextField(controller: nameCtrl, decoration: const InputDecoration(labelText: 'Item Name')),
              TextField(controller: descCtrl, decoration: const InputDecoration(labelText: 'Description')),
              TextField(controller: priceCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Price (\$)')),
              TextField(controller: imgCtrl, decoration: const InputDecoration(labelText: 'Image URL')),
            ],
          ),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('CANCEL')),
          ElevatedButton(
            onPressed: () async {
              final payload = {
                'name': nameCtrl.text.trim(),
                'description': descCtrl.text.trim(),
                'price': double.tryParse(priceCtrl.text) ?? 0.0,
                'category': selectedCatId,
                'imageUrl': imgCtrl.text.trim(),
                'isAvailable': true,
              };
              await ApiService.post('/products', payload);
              if (!mounted) return;
              Navigator.pop(ctx);
              _loadMenu();
            },
            child: const Text('SAVE ITEM'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Menu Management'),
        actions: [
          IconButton(icon: const Icon(Icons.add), onPressed: _showAddProductDialog),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: _products.length,
              itemBuilder: (context, index) {
                final p = _products[index];
                return Card(
                  margin: const EdgeInsets.only(bottom: 12),
                  child: ListTile(
                    leading: ClipRRect(
                      borderRadius: BorderRadius.circular(8),
                      child: Image.network(p.imageUrl, width: 50, height: 50, fit: BoxFit.cover),
                    ),
                    title: Text(p.name, style: const TextStyle(fontWeight: FontWeight.bold)),
                    subtitle: Text('\$${p.price.toStringAsFixed(2)} • ${p.isAvailable ? "AVAILABLE" : "UNAVAILABLE"}'),
                    trailing: Switch(
                      value: p.isAvailable,
                      activeColor: const Color(0xFFD97706),
                      onChanged: (_) => _toggleAvailability(p.id),
                    ),
                  ),
                );
              },
            ),
      floatingActionButton: FloatingActionButton(
        backgroundColor: const Color(0xFF4A2E2B),
        onPressed: _showAddProductDialog,
        child: const Icon(Icons.add, color: Colors.white),
      ),
    );
  }
}
