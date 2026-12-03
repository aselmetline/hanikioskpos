import { useCategories } from '@/contexts/CategoriesContext';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

interface CategoryFilterProps {
  selectedCategory: string | null;
  onSelectCategory: (category: string | null) => void;
}

export function CategoryFilter({ selectedCategory, onSelectCategory }: CategoryFilterProps) {
  const { t, language } = useLanguage();
  const { productCategories } = useCategories();
  const categories = productCategories.filter(c => c.is_active || c.id === selectedCategory);
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      <Button variant="ghost"
        onClick={() => onSelectCategory(null)}
        className={`shrink-0 px-4 py-2 rounded-xl font-medium text-sm transition-all duration-200 ${
          selectedCategory === null
            ? 'bg-primary text-primary-foreground'
            : 'bg-secondary text-secondary-foreground'
        }`}
      >
        {t('common.all')}
      </Button>
      
      {categories.map((category) => (
        <Button variant="ghost"
          key={category.id}
          onClick={() => onSelectCategory(category.id)}
          className={`shrink-0 px-4 py-2 rounded-xl font-medium text-sm transition-all duration-200 flex items-center gap-2 ${
            selectedCategory === category.id
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-secondary-foreground'
          }`}
        >
          <span>{category.icon}</span>
          <span>{language === 'fr' ? category.name : category.nameAr}</span>
        </Button>
      ))}
    </div>
  );
}
