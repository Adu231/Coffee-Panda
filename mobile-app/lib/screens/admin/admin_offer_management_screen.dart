import 'package:flutter/material.dart';
import '../../services/api_service.dart';
import '../../models/offer_model.dart';

class AdminOfferManagementScreen extends StatefulWidget {
  const AdminOfferManagementScreen({super.key});

  @override
  State<AdminOfferManagementScreen> createState() => _AdminOfferManagementScreenState();
}

class _AdminOfferManagementScreenState extends State<AdminOfferManagementScreen> {
  List<OfferModel> _offers = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadOffers();
  }

  Future<void> _loadOffers() async {
    setState(() => _isLoading = true);
    final res = await ApiService.get('/offers');
    if (mounted) {
      setState(() {
        if (res['success'] == true && res['offers'] != null) {
          _offers = (res['offers'] as List).map((o) => OfferModel.fromJson(o)).toList();
        }
        _isLoading = false;
      });
    }
  }

  void _showAddOfferDialog() {
    final titleCtrl = TextEditingController();
    final codeCtrl = TextEditingController();
    final valueCtrl = TextEditingController();
    final minCtrl = TextEditingController(text: '10');

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Create Offer / Promo Code'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(controller: titleCtrl, decoration: const InputDecoration(labelText: 'Offer Title')),
            TextField(controller: codeCtrl, decoration: const InputDecoration(labelText: 'Promo Code (e.g. PANDA20)')),
            TextField(controller: valueCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Discount % or \$ Value')),
            TextField(controller: minCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Min Order Amount (\$)')),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('CANCEL')),
          ElevatedButton(
            onPressed: () async {
              final payload = {
                'title': titleCtrl.text.trim(),
                'code': codeCtrl.text.trim().toUpperCase(),
                'discountType': 'PERCENTAGE',
                'discountValue': double.tryParse(valueCtrl.text) ?? 10.0,
                'minOrderAmount': double.tryParse(minCtrl.text) ?? 10.0,
              };
              await ApiService.post('/offers', payload);
              if (!mounted) return;
              Navigator.pop(ctx);
              _loadOffers();
            },
            child: const Text('CREATE OFFER'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Offers & Discounts'),
        actions: [
          IconButton(icon: const Icon(Icons.add), onPressed: _showAddOfferDialog),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: _offers.length,
              itemBuilder: (context, index) {
                final offer = _offers[index];
                return Card(
                  margin: const EdgeInsets.only(bottom: 12),
                  child: ListTile(
                    leading: const CircleAvatar(
                      backgroundColor: Color(0xFFD97706),
                      child: Icon(Icons.local_offer, color: Colors.white),
                    ),
                    title: Text(offer.title, style: const TextStyle(fontWeight: FontWeight.bold)),
                    subtitle: Text('Code: ${offer.code} • ${offer.discountValue}% OFF'),
                    trailing: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                      decoration: BoxDecoration(color: Colors.green.shade100, borderRadius: BorderRadius.circular(6)),
                      child: const Text('ACTIVE', style: TextStyle(color: Colors.green, fontSize: 11, fontWeight: FontWeight.bold)),
                    ),
                  ),
                );
              },
            ),
      floatingActionButton: FloatingActionButton(
        backgroundColor: const Color(0xFF4A2E2B),
        onPressed: _showAddOfferDialog,
        child: const Icon(Icons.add, color: Colors.white),
      ),
    );
  }
}
