from drf_spectacular.utils import extend_schema, extend_schema_view

from .serializers import (
    CategorySerializer,
    StatusSerializer,
    SubcategorySerializer,
    TransactionSerializer,
    TransactionTypeSerializer,
)

status_schema = extend_schema_view(
    list=extend_schema(
        summary="Список статусов",
        description="Получить список всех статусов операций",
        tags=["Статусы"],
    ),
    create=extend_schema(
        summary="Создать статус",
        description="Создать новый статус операции",
        tags=["Статусы"],
        request=StatusSerializer,
        responses={201: StatusSerializer},
    ),
    retrieve=extend_schema(
        summary="Получить статус",
        description="Получить детали статуса по ID",
        tags=["Статусы"],
        responses={200: StatusSerializer},
    ),
    partial_update=extend_schema(
        summary="Частичное обновление статуса",
        description="Частично обновить существующий статус",
        tags=["Статусы"],
        request=StatusSerializer,
        responses={200: StatusSerializer},
    ),
    destroy=extend_schema(
        summary="Удалить статус",
        description="Удалить статус операции",
        tags=["Статусы"],
    ),
)


transaction_type_schema = extend_schema_view(
    list=extend_schema(
        summary="Список типов операций",
        description="Получить список всех типов операций (Пополнение, Списание)",
        tags=["Типы операций"],
    ),
    create=extend_schema(
        summary="Создать тип операции",
        description="Создать новый тип операции",
        tags=["Типы операций"],
        request=TransactionTypeSerializer,
        responses={201: TransactionTypeSerializer},
    ),
    retrieve=extend_schema(
        summary="Получить тип операции",
        description="Получить детали типа операции по ID",
        tags=["Типы операций"],
        responses={200: TransactionTypeSerializer},
    ),
    partial_update=extend_schema(
        summary="Частичное обновление типа операции",
        description="Частично обновить существующий тип операции",
        tags=["Типы операций"],
        request=TransactionTypeSerializer,
        responses={200: TransactionTypeSerializer},
    ),
    destroy=extend_schema(
        summary="Удалить тип операции",
        description="Удалить тип операции",
        tags=["Типы операций"],
    ),
)


category_schema = extend_schema_view(
    list=extend_schema(
        summary="Список категорий",
        description="Получить список всех категорий с привязкой к типам операций",
        tags=["Категории"],
    ),
    create=extend_schema(
        summary="Создать категорию",
        description="Создать новую категорию для определенного типа операции",
        tags=["Категории"],
        request=CategorySerializer,
        responses={201: CategorySerializer},
    ),
    retrieve=extend_schema(
        summary="Получить категорию",
        description="Получить детали категории по ID",
        tags=["Категории"],
        responses={200: CategorySerializer},
    ),
    partial_update=extend_schema(
        summary="Частичное обновление категории",
        description="Частично обновить существующую категорию",
        tags=["Категории"],
        request=CategorySerializer,
        responses={200: CategorySerializer},
    ),
    destroy=extend_schema(
        summary="Удалить категорию",
        description="Удалить категорию",
        tags=["Категории"],
    ),
)


subcategory_schema = extend_schema_view(
    list=extend_schema(
        summary="Список подкатегорий",
        description="Получить список всех подкатегорий с привязкой к категориям",
        tags=["Категории"],
    ),
    create=extend_schema(
        summary="Создать подкатегорию",
        description="Создать новую подкатегорию для определенной категории",
        tags=["Категории"],
        request=SubcategorySerializer,
        responses={201: SubcategorySerializer},
    ),
    retrieve=extend_schema(
        summary="Получить подкатегорию",
        description="Получить детали подкатегории по ID",
        tags=["Категории"],
        responses={200: SubcategorySerializer},
    ),
    partial_update=extend_schema(
        summary="Частичное обновление подкатегории",
        description="Частично обновить существующую подкатегорию",
        tags=["Категории"],
        request=SubcategorySerializer,
        responses={200: SubcategorySerializer},
    ),
    destroy=extend_schema(
        summary="Удалить подкатегорию",
        description="Удалить подкатегорию",
        tags=["Категории"],
    ),
)


transaction_schema = extend_schema_view(
    list=extend_schema(
        summary="Список транзакций",
        description="Получить список всех транзакций "
        "с фильтрацией по дате, статусу, типу, категории, подкатегории",
        tags=["Транзакции"],
    ),
    create=extend_schema(
        summary="Создать транзакцию",
        description="Создать новую запись о движении денежных средств",
        tags=["Транзакции"],
        request=TransactionSerializer,
        responses={201: TransactionSerializer},
    ),
    retrieve=extend_schema(
        summary="Получить транзакцию",
        description="Получить детали транзакции по ID",
        tags=["Транзакции"],
        responses={200: TransactionSerializer},
    ),
    partial_update=extend_schema(
        summary="Частичное обновление транзакции",
        description="Частично обновить существующую транзакцию",
        tags=["Транзакции"],
        request=TransactionSerializer,
        responses={200: TransactionSerializer},
    ),
    destroy=extend_schema(
        summary="Удалить транзакцию",
        description="Удалить транзакцию",
        tags=["Транзакции"],
    ),
)
