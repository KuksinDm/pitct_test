class TransactionValidator:
    @staticmethod
    def validate_category_match(category, transaction_type):
        if category and transaction_type:
            if category.transaction_type != transaction_type:
                return "Категория должна соответствовать выбранному типу операции"
        return None

    @staticmethod
    def validate_subcategory_match(subcategory, category):
        if subcategory and category:
            if subcategory.category != category:
                return "Подкатегория должна соответствовать выбранной категории"
        return None
